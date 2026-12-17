package com.smartlibrary.analytics.service;

import com.smartlibrary.analytics.dto.AnalyticsOverviewDto;
import com.smartlibrary.analytics.repository.AnalyticsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    private final AnalyticsRepository analyticsRepository;

    public AnalyticsOverviewDto getOverview() {
        return AnalyticsOverviewDto.builder()
                .totalBooks(0)
                .activeLoans(0)
                .overdueLoans(0)
                .build();
    }
}
