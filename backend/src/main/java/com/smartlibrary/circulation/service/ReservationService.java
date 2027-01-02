package com.smartlibrary.circulation.service;

import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.dto.ReservationDto;
import com.smartlibrary.circulation.entity.Reservation;
import com.smartlibrary.circulation.repository.LoanRepository;
import com.smartlibrary.circulation.repository.ReservationRepository;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.common.exception.ResourceNotFoundException;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private static final List<String> ACTIVE_RESERVATION_STATUSES = List.of("WAITING", "READY_FOR_PICKUP");
    private static final List<String> ACTIVE_LOAN_STATUSES = List.of("BORROWED", "OVERDUE");

    private final ReservationRepository reservationRepository;
    private final BookRepository bookRepository;
    private final LoanRepository loanRepository;
    private final UserService userService;

    @Transactional
    public ReservationDto createReservation(Long userId, Long bookId) {
        User user = userService.findByIdOrThrow(userId);
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đầu sách với ID: " + bookId));

        if (!book.isActive()) {
            throw BusinessException.unprocessable("BOOK_UNAVAILABLE", "Đầu sách này hiện đã ngừng phục vụ");
        }

        if (book.getAvailableCopies() > 0) {
            throw BusinessException.unprocessable(
                    "BOOK_AVAILABLE_FOR_BORROW",
                    "Sách hiện vẫn còn bản sao trên kệ. Bạn có thể đặt mượn trực tiếp thay vì đặt trước"
            );
        }

        if (loanRepository.existsByUserIdAndBookIdAndStatusIn(userId, bookId, ACTIVE_LOAN_STATUSES)) {
            throw BusinessException.conflict(
                    "ALREADY_BORROWED",
                    "Bạn đang mượn cuốn sách này rồi, không cần đặt trước"
            );
        }

        if (reservationRepository.existsByUserIdAndBookIdAndStatusIn(userId, bookId, ACTIVE_RESERVATION_STATUSES)) {
            throw BusinessException.conflict(
                    "ALREADY_RESERVED",
                    "Bạn đã có yêu cầu đặt trước đang hoạt động cho đầu sách này"
            );
        }

        int nextPosition = reservationRepository.findMaxQueuePosition(bookId, ACTIVE_RESERVATION_STATUSES) + 1;
        Reservation reservation = Reservation.builder()
                .user(user)
                .book(book)
                .queuePosition(nextPosition)
                .status("WAITING")
                .build();

        return toDto(reservationRepository.save(reservation));
    }

    @Transactional
    public ReservationDto cancelReservation(Long userId, boolean isStaff, Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy yêu cầu đặt trước với ID: " + reservationId));

        if (!isStaff && !reservation.getUser().getId().equals(userId)) {
            throw BusinessException.forbidden("ACCESS_DENIED", "Bạn không có quyền hủy yêu cầu đặt trước này");
        }

        if (!ACTIVE_RESERVATION_STATUSES.contains(reservation.getStatus())) {
            throw BusinessException.unprocessable(
                    "CANNOT_CANCEL_RESERVATION",
                    "Chỉ có thể hủy yêu cầu đặt trước đang chờ hoặc sẵn sàng nhận"
            );
        }

        reservation.setStatus("CANCELLED");
        Reservation saved = reservationRepository.save(reservation);
        recalculateQueuePositions(reservation.getBook().getId());
        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ReservationDto> getMyReservations(Long userId) {
        return reservationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    private void recalculateQueuePositions(Long bookId) {
        List<Reservation> waiting = reservationRepository
                .findByBookIdAndStatusOrderByQueuePositionAsc(bookId, "WAITING");
        for (int i = 0; i < waiting.size(); i++) {
            waiting.get(i).setQueuePosition(i + 1);
        }
        if (!waiting.isEmpty()) {
            reservationRepository.saveAll(waiting);
        }
    }

    public ReservationDto toDto(Reservation r) {
        return ReservationDto.builder()
                .id(r.getId())
                .userId(r.getUser().getId())
                .userFullName(r.getUser().getFullName())
                .bookId(r.getBook().getId())
                .bookTitle(r.getBook().getTitle())
                .bookAuthor(r.getBook().getAuthor())
                .bookCoverUrl(r.getBook().getCoverUrl())
                .queuePosition(r.getQueuePosition())
                .status(r.getStatus())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
