package com.smartlibrary.analytics.service;

import com.smartlibrary.analytics.dto.AnalyticsOverviewDto;
import com.smartlibrary.analytics.dto.OverdueAlertsDto;
import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.dto.LoanDto;
import com.smartlibrary.circulation.entity.Loan;
import com.smartlibrary.circulation.repository.LoanRepository;
import com.smartlibrary.circulation.service.LoanService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {

    @Mock
    private BookRepository bookRepository;
    @Mock
    private LoanRepository loanRepository;
    @Mock
    private LoanService loanService;

    private AnalyticsService analyticsService;

    @BeforeEach
    void setUp() {
        analyticsService = new AnalyticsService(bookRepository, loanRepository, loanService);
    }

    @Test
    void getOverview_returnsBookTotalsAndSevenDayTrends() {
        Book b1 = Book.builder().id(1L).totalCopies(5).availableCopies(3).active(true).build();
        Book b2 = Book.builder().id(2L).totalCopies(4).availableCopies(2).active(true).build();

        when(bookRepository.findByActiveTrue()).thenReturn(List.of(b1, b2));
        when(loanRepository.countByStatusIn(any())).thenReturn(4L);
        when(loanRepository.countByStatus("OVERDUE")).thenReturn(1L);
        when(loanRepository.countByStatus("RETURNED")).thenReturn(7L);
        when(loanRepository.countByStatusAndDueAtBetween(eq("BORROWED"), any(), any())).thenReturn(2L);
        when(loanRepository.countByBorrowedAtBetween(any(), any())).thenReturn(1L);
        when(loanRepository.countByReturnedAtBetween(any(), any())).thenReturn(0L);

        AnalyticsOverviewDto overview = analyticsService.getOverview();

        assertEquals(2L, overview.getTotalBooks());
        assertEquals(9L, overview.getTotalCopies());
        assertEquals(5L, overview.getAvailableCopies());
        assertEquals(4L, overview.getActiveLoans());
        assertEquals(1L, overview.getOverdueLoans());
        assertEquals(2L, overview.getDueSoonLoans());
        assertEquals(7L, overview.getReturnedLoans());
        assertEquals(7, overview.getDailyTrends().size());
    }

    @Test
    void getOverdueAlerts_mapsOverdueAndDueSoonLists() {
        Loan overdueLoan = Loan.builder().id(10L).status("OVERDUE").dueAt(Instant.now().minusSeconds(3600)).build();
        Loan soonLoan = Loan.builder().id(11L).status("BORROWED").dueAt(Instant.now().plusSeconds(3600)).build();

        when(loanRepository.findByStatusOrderByDueAtAsc("OVERDUE")).thenReturn(List.of(overdueLoan));
        when(loanRepository.findByStatusAndDueAtBetweenOrderByDueAtAsc(eq("BORROWED"), any(), any()))
                .thenReturn(List.of(soonLoan));
        when(loanService.toDto(overdueLoan)).thenReturn(LoanDto.builder().id(10L).status("OVERDUE").build());
        when(loanService.toDto(soonLoan)).thenReturn(LoanDto.builder().id(11L).status("BORROWED").build());

        OverdueAlertsDto alerts = analyticsService.getOverdueAlerts(2);

        assertEquals(1, alerts.getOverdueLoans().size());
        assertEquals(1, alerts.getDueSoonLoans().size());
        assertEquals(10L, alerts.getOverdueLoans().get(0).getId());
        assertEquals(11L, alerts.getDueSoonLoans().get(0).getId());
    }
}
