package com.smartlibrary.analytics.service;

import com.smartlibrary.analytics.dto.AnalyticsOverviewDto;
import com.smartlibrary.analytics.dto.LoanTrendPointDto;
import com.smartlibrary.analytics.dto.OverdueAlertsDto;
import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.dto.LoanDto;
import com.smartlibrary.circulation.repository.LoanRepository;
import com.smartlibrary.circulation.service.LoanService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private static final List<String> ACTIVE_STATUSES = List.of("BORROWED", "OVERDUE");
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter LABEL_FMT = DateTimeFormatter.ofPattern("dd/MM");

    private final BookRepository bookRepository;
    private final LoanRepository loanRepository;
    private final LoanService loanService;

    @Transactional
    public AnalyticsOverviewDto getOverview() {
        Instant now = Instant.now();
        loanRepository.markOverdueLoans(now);

        List<Book> activeBooks = bookRepository.findByActiveTrue();
        long totalBooks = activeBooks.size();
        long totalCopies = activeBooks.stream().mapToLong(Book::getTotalCopies).sum();
        long availableCopies = activeBooks.stream().mapToLong(Book::getAvailableCopies).sum();

        long activeLoans = loanRepository.countByStatusIn(ACTIVE_STATUSES);
        long overdueLoans = loanRepository.countByStatus("OVERDUE");
        long returnedLoans = loanRepository.countByStatus("RETURNED");
        long dueSoonLoans = loanRepository.countByStatusAndDueAtBetween(
                "BORROWED", now, now.plusSeconds(2L * 86_400L)
        );

        LocalDate today = LocalDate.now(VN_ZONE);
        List<LoanTrendPointDto> dailyTrends = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            Instant start = day.atStartOfDay(VN_ZONE).toInstant();
            Instant end = day.plusDays(1).atStartOfDay(VN_ZONE).toInstant();
            dailyTrends.add(LoanTrendPointDto.builder()
                    .label(day.format(LABEL_FMT))
                    .borrowed(loanRepository.countByBorrowedAtBetween(start, end))
                    .returned(loanRepository.countByReturnedAtBetween(start, end))
                    .build());
        }

        return AnalyticsOverviewDto.builder()
                .totalBooks(totalBooks)
                .totalCopies(totalCopies)
                .availableCopies(availableCopies)
                .activeLoans(activeLoans)
                .overdueLoans(overdueLoans)
                .dueSoonLoans(dueSoonLoans)
                .returnedLoans(returnedLoans)
                .dailyTrends(dailyTrends)
                .build();
    }

    @Transactional
    public OverdueAlertsDto getOverdueAlerts(int daysAhead) {
        int safeDays = Math.max(1, Math.min(30, daysAhead));
        Instant now = Instant.now();
        loanRepository.markOverdueLoans(now);

        List<LoanDto> overdue = loanRepository.findByStatusOrderByDueAtAsc("OVERDUE")
                .stream()
                .map(loanService::toDto)
                .toList();

        List<LoanDto> dueSoon = loanRepository.findByStatusAndDueAtBetweenOrderByDueAtAsc(
                        "BORROWED", now, now.plusSeconds(safeDays * 86_400L)
                )
                .stream()
                .map(loanService::toDto)
                .toList();

        return OverdueAlertsDto.builder()
                .overdueLoans(overdue)
                .dueSoonLoans(dueSoon)
                .build();
    }
}
