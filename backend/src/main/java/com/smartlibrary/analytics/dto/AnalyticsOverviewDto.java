package com.smartlibrary.analytics.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class AnalyticsOverviewDto {
    private long totalBooks;
    private long totalCopies;
    private long availableCopies;
    private long activeLoans;
    private long overdueLoans;
    private long dueSoonLoans;
    private long returnedLoans;
    private List<LoanTrendPointDto> dailyTrends;
}
