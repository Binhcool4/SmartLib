package com.smartlibrary.circulation.service;

import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.dto.ReservationDto;
import com.smartlibrary.circulation.entity.Reservation;
import com.smartlibrary.circulation.repository.LoanRepository;
import com.smartlibrary.circulation.repository.ReservationRepository;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;
    @Mock
    private BookRepository bookRepository;
    @Mock
    private LoanRepository loanRepository;
    @Mock
    private UserService userService;

    private ReservationService reservationService;

    @BeforeEach
    void setUp() {
        reservationService = new ReservationService(reservationRepository, bookRepository, loanRepository, userService);
    }

    @Test
    void createReservation_whenOutOfStock_assignsNextFifoPosition() {
        User reader = User.builder().id(10L).fullName("Reader").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("DDIA").author("M. Kleppmann").totalCopies(2).availableCopies(0).active(true).build();

        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(loanRepository.existsByUserIdAndBookIdAndStatusIn(eq(10L), eq(1L), any())).thenReturn(false);
        when(reservationRepository.existsByUserIdAndBookIdAndStatusIn(eq(10L), eq(1L), any())).thenReturn(false);
        when(reservationRepository.findMaxQueuePosition(eq(1L), any())).thenReturn(2);
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> {
            Reservation r = inv.getArgument(0);
            r.setId(77L);
            return r;
        });

        ReservationDto dto = reservationService.createReservation(10L, 1L);

        assertEquals(77L, dto.getId());
        assertEquals(3, dto.getQueuePosition());
        assertEquals("WAITING", dto.getStatus());
    }

    @Test
    void createReservation_whenBookAvailable_throwsUnprocessable() {
        User reader = User.builder().id(10L).fullName("Reader").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("Clean Code").totalCopies(2).availableCopies(1).active(true).build();

        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));

        BusinessException ex = assertThrows(BusinessException.class, () -> reservationService.createReservation(10L, 1L));
        assertEquals("BOOK_AVAILABLE_FOR_BORROW", ex.getErrorCode());
    }

    @Test
    void cancelReservation_byOwner_setsCancelledAndReordersQueue() {
        User reader = User.builder().id(10L).fullName("Reader").role("READER").build();
        Book book = Book.builder().id(1L).title("DDIA").build();
        Reservation r1 = Reservation.builder().id(1L).user(reader).book(book).queuePosition(1).status("WAITING").build();
        Reservation r2 = Reservation.builder().id(2L).user(reader).book(book).queuePosition(2).status("WAITING").build();

        when(reservationRepository.findById(1L)).thenReturn(Optional.of(r1));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));
        when(reservationRepository.findByBookIdAndStatusOrderByQueuePositionAsc(1L, "WAITING")).thenReturn(List.of(r2));

        ReservationDto dto = reservationService.cancelReservation(10L, false, 1L);

        assertEquals("CANCELLED", dto.getStatus());
        assertEquals(1, r2.getQueuePosition());
    }
}
