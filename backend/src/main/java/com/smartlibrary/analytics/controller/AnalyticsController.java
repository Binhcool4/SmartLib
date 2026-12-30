package com.smartlibrary.analytics.controller;

import com.smartlibrary.analytics.dto.AnalyticsOverviewDto;
import com.smartlibrary.analytics.dto.OverdueAlertsDto;
import com.smartlibrary.analytics.service.AnalyticsService;
import com.smartlibrary.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/analytics")
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/overview")
    public ApiResponse<AnalyticsOverviewDto> getOverview() {
        return ApiResponse.ok(analyticsService.getOverview());
    }

    @GetMapping("/overdue")
    public ApiResponse<OverdueAlertsDto> getOverdue(
            @RequestParam(defaultValue = "2") int daysAhead
    ) {
        return ApiResponse.ok(analyticsService.getOverdueAlerts(daysAhead));
    }
}
