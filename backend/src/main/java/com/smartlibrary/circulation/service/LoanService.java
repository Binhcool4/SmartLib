package com.smartlibrary.circulation.service;

import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.dto.CreateLoanRequest;
import com.smartlibrary.circulation.dto.LoanDto;
import com.smartlibrary.circulation.entity.Loan;
import com.smartlibrary.circulation.repository.FineRepository;
import com.smartlibrary.circulation.repository.LoanRepository;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.common.exception.ResourceNotFoundException;
import com.smartlibrary.common.util.DateTimeUtil;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class LoanService {

    public static final int DEFAULT_LOAN_DAYS = 14;
    public static final int MAX_ACTIVE_LOANS = 5;
    private static final List<String> ACTIVE_STATUSES = List.of("BORROWED", "OVERDUE");

    private final LoanRepository loanRepository;
    private final BookRepository bookRepository;
    private final FineRepository fineRepository;
    private final UserService userService;

    @Transactional
    public LoanDto borrowBook(Long actorUserId, boolean isStaff, CreateLoanRequest request) {
        if (isStaff && request.getUserId() == null) {
            throw BusinessException.forbidden(
                    "STAFF_CANNOT_BORROW",
                    "Tài khoản Thủ thư và Admin không sử dụng chức năng tự mượn sách. Vui lòng chọn một Độc giả để lập phiếu mượn"
            );
        }

        Long borrowerId = isStaff ? request.getUserId() : actorUserId;
        User borrower = userService.findByIdOrThrow(borrowerId);

        if (!"READER".equalsIgnoreCase(borrower.getRole())) {
            throw BusinessException.unprocessable(
                    "TARGET_MUST_BE_READER",
                    "Chỉ tài khoản Độc giả (READER) mới được phép mượn sách"
            );
        }

        if (!borrower.isActive()) {
            throw BusinessException.forbidden("ACCOUNT_INACTIVE", "Tài khoản độc giả đang bị khóa, không thể mượn sách");
        }

        if (fineRepository.existsByLoanUserIdAndPaidFalse(borrowerId)) {
            throw BusinessException.unprocessable(
                    "UNPAID_FINE_EXISTS",
                    "Độc giả đang có khoản phạt chưa thanh toán. Vui lòng thanh toán trước khi mượn thêm"
            );
        }

        // Lock book row to prevent race condition causing negative inventory (NFR-R01)
        Book book = bookRepository.findByIdForUpdate(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đầu sách với ID: " + request.getBookId()));

        if (!book.isActive()) {
            throw BusinessException.unprocessable("BOOK_UNAVAILABLE", "Đầu sách này hiện đã ngừng phục vụ");
        }

        long activeLoansCount = loanRepository.countByUserIdAndStatusIn(borrowerId, ACTIVE_STATUSES);
        if (activeLoansCount >= MAX_ACTIVE_LOANS) {
            throw BusinessException.unprocessable(
                    "LOAN_LIMIT_EXCEEDED",
                    "Bạn đã đạt giới hạn mượn tối đa " + MAX_ACTIVE_LOANS + " cuốn sách cùng lúc"
            );
        }

        if (loanRepository.existsByUserIdAndBookIdAndStatusIn(borrowerId, book.getId(), ACTIVE_STATUSES)) {
            throw BusinessException.conflict(
                    "ALREADY_BORROWED",
                    "Bạn đang mượn cuốn sách này và chưa trả lại thư viện"
            );
        }

        if (book.getAvailableCopies() <= 0) {
            throw BusinessException.unprocessable(
                    "OUT_OF_STOCK",
                    "Đầu sách hiện đã hết bản sao sẵn có trên kệ. Vui lòng đặt trước giữ chỗ"
            );
        }

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        Instant now = Instant.now();
        Loan loan = Loan.builder()
                .user(borrower)
                .book(book)
                .borrowedAt(now)
                .dueAt(DateTimeUtil.addDays(now, DEFAULT_LOAN_DAYS))
                .renewCount(0)
                .status("BORROWED")
                .build();

        return toDto(loanRepository.save(loan));
    }

    @Transactional
    public LoanDto returnBook(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phiếu mượn với ID: " + loanId));

        if ("RETURNED".equalsIgnoreCase(loan.getStatus())) {
            throw BusinessException.unprocessable("LOAN_ALREADY_RETURNED", "Phiếu mượn này đã được trả trước đó");
        }

        Book book = bookRepository.findByIdForUpdate(loan.getBook().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đầu sách liên quan"));

        loan.setReturnedAt(Instant.now());
        loan.setStatus("RETURNED");
        loanRepository.save(loan);

        if (book.getAvailableCopies() < book.getTotalCopies()) {
            book.setAvailableCopies(book.getAvailableCopies() + 1);
            bookRepository.save(book);
        }

        return toDto(loan);
    }

    @Transactional
    public Page<LoanDto> getMyLoans(Long userId, String status, Pageable pageable) {
        loanRepository.markOverdueLoans(Instant.now());
        return loanRepository.findByUserAndStatus(userId, status, pageable).map(this::toDto);
    }

    @Transactional
    public Page<LoanDto> listAllLoans(String status, String keyword, Pageable pageable) {
        loanRepository.markOverdueLoans(Instant.now());
        return loanRepository.searchLoans(status, keyword == null ? null : keyword.trim(), pageable).map(this::toDto);
    }

    @Scheduled(fixedDelay = 60_000L)
    @Transactional
    public void scheduledMarkOverdue() {
        int updated = loanRepository.markOverdueLoans(Instant.now());
        if (updated > 0) {
            log.info("Da cap nhat {} phieu muon sang trang thai OVERDUE", updated);
        }
    }

    public LoanDto toDto(Loan loan) {
        return LoanDto.builder()
                .id(loan.getId())
                .userId(loan.getUser().getId())
                .userEmail(loan.getUser().getEmail())
                .userFullName(loan.getUser().getFullName())
                .bookId(loan.getBook().getId())
                .bookTitle(loan.getBook().getTitle())
                .bookAuthor(loan.getBook().getAuthor())
                .bookCoverUrl(loan.getBook().getCoverUrl())
                .borrowedAt(loan.getBorrowedAt())
                .dueAt(loan.getDueAt())
                .returnedAt(loan.getReturnedAt())
                .renewCount(loan.getRenewCount())
                .status(loan.getStatus())
                .build();
    }
}
