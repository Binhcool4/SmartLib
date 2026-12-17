package com.smartlibrary.analytics.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AnalyticsOverviewDto {
    private long totalBooks;
    private long activeLoans;
    private long overdueLoans;
}
