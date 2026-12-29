package com.smartlibrary.circulation.service;

import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.dto.CreateLoanRequest;
import com.smartlibrary.circulation.dto.LoanDto;
import com.smartlibrary.circulation.entity.Loan;
import com.smartlibrary.circulation.repository.FineRepository;
import com.smartlibrary.circulation.repository.LoanRepository;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LoanServiceTest {

    @Mock
    private LoanRepository loanRepository;
    @Mock
    private BookRepository bookRepository;
    @Mock
    private FineRepository fineRepository;
    @Mock
    private UserService userService;

    private LoanService loanService;

    @BeforeEach
    void setUp() {
        loanService = new LoanService(loanRepository, bookRepository, fineRepository, userService);
    }

    @Test
    void borrowBook_success_decrementsAvailableCopiesAndSetsDueDate() {
        User reader = User.builder().id(10L).email("r@smartlib.vn").fullName("Reader").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("Clean Code").author("R. Martin").totalCopies(3).availableCopies(1).active(true).build();

        CreateLoanRequest req = new CreateLoanRequest();
        req.setBookId(1L);

        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(fineRepository.existsByLoanUserIdAndPaidFalse(10L)).thenReturn(false);
        when(bookRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(book));
        when(loanRepository.countByUserIdAndStatusIn(eq(10L), anyCollection())).thenReturn(0L);
        when(loanRepository.existsByUserIdAndBookIdAndStatusIn(eq(10L), eq(1L), anyCollection())).thenReturn(false);
        when(loanRepository.save(any(Loan.class))).thenAnswer(inv -> {
            Loan l = inv.getArgument(0);
            l.setId(99L);
            return l;
        });

        LoanDto dto = loanService.borrowBook(10L, false, req);

        assertEquals(99L, dto.getId());
        assertEquals("BORROWED", dto.getStatus());
        assertEquals(0, book.getAvailableCopies());
        assertTrue(dto.getDueAt().isAfter(dto.getBorrowedAt()));
    }

    @Test
    void borrowBook_outOfStock_throwsUnprocessable() {
        User reader = User.builder().id(10L).email("r@smartlib.vn").fullName("Reader").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("DDIA").author("M. Kleppmann").totalCopies(2).availableCopies(0).active(true).build();

        CreateLoanRequest req = new CreateLoanRequest();
        req.setBookId(1L);

        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(fineRepository.existsByLoanUserIdAndPaidFalse(10L)).thenReturn(false);
        when(bookRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(book));
        when(loanRepository.countByUserIdAndStatusIn(eq(10L), anyCollection())).thenReturn(1L);
        when(loanRepository.existsByUserIdAndBookIdAndStatusIn(eq(10L), eq(1L), anyCollection())).thenReturn(false);

        BusinessException ex = assertThrows(BusinessException.class, () -> loanService.borrowBook(10L, false, req));
        assertEquals("OUT_OF_STOCK", ex.getErrorCode());
    }

    @Test
    void borrowBook_unpaidFine_throwsUnprocessable() {
        User reader = User.builder().id(10L).email("r@smartlib.vn").fullName("Reader").role("READER").active(true).build();
        CreateLoanRequest req = new CreateLoanRequest();
        req.setBookId(1L);

        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(fineRepository.existsByLoanUserIdAndPaidFalse(10L)).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> loanService.borrowBook(10L, false, req));
        assertEquals("UNPAID_FINE_EXISTS", ex.getErrorCode());
    }

    @Test
    void returnBook_success_restoresAvailableCopies() {
        User reader = User.builder().id(10L).email("r@smartlib.vn").fullName("Reader").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("Clean Code").author("R. Martin").totalCopies(3).availableCopies(2).active(true).build();
        Loan loan = Loan.builder().id(50L).user(reader).book(book).borrowedAt(Instant.now().minusSeconds(3600)).dueAt(Instant.now().plusSeconds(3600)).status("BORROWED").build();

        when(loanRepository.findById(50L)).thenReturn(Optional.of(loan));
        when(bookRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(book));

        LoanDto dto = loanService.returnBook(50L);

        assertEquals("RETURNED", dto.getStatus());
        assertNotNull(dto.getReturnedAt());
        assertEquals(3, book.getAvailableCopies());
    }

    @Test
    void borrowBook_staffWithoutTargetUser_throwsForbidden() {
        CreateLoanRequest req = new CreateLoanRequest();
        req.setBookId(1L);

        BusinessException ex = assertThrows(BusinessException.class, () -> loanService.borrowBook(1L, true, req));
        assertEquals("STAFF_CANNOT_BORROW", ex.getErrorCode());
    }

    @Test
    void borrowBook_targetIsLibrarian_throwsUnprocessable() {
        User librarian = User.builder().id(20L).email("lib@smartlib.vn").fullName("Librarian").role("LIBRARIAN").active(true).build();
        CreateLoanRequest req = new CreateLoanRequest();
        req.setBookId(1L);
        req.setUserId(20L);

        when(userService.findByIdOrThrow(20L)).thenReturn(librarian);

        BusinessException ex = assertThrows(BusinessException.class, () -> loanService.borrowBook(1L, true, req));
        assertEquals("TARGET_MUST_BE_READER", ex.getErrorCode());
    }

    @Test
    void borrowBook_staffOnBehalfOfReader_success() {
        User reader = User.builder().id(10L).email("r@smartlib.vn").fullName("Reader").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("Clean Code").author("R. Martin").totalCopies(3).availableCopies(2).active(true).build();

        CreateLoanRequest req = new CreateLoanRequest();
        req.setBookId(1L);
        req.setUserId(10L);

        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(fineRepository.existsByLoanUserIdAndPaidFalse(10L)).thenReturn(false);
        when(bookRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(book));
        when(loanRepository.countByUserIdAndStatusIn(eq(10L), anyCollection())).thenReturn(0L);
        when(loanRepository.existsByUserIdAndBookIdAndStatusIn(eq(10L), eq(1L), anyCollection())).thenReturn(false);
        when(loanRepository.save(any(Loan.class))).thenAnswer(inv -> {
            Loan l = inv.getArgument(0);
            l.setId(101L);
            return l;
        });

        LoanDto dto = loanService.borrowBook(2L, true, req);

        assertEquals(101L, dto.getId());
        assertEquals(10L, dto.getUserId());
        assertEquals(1, book.getAvailableCopies());
    }
}
