package com.smartlibrary.analytics.entity;

import lombok.Data;

@Data
public class AnalyticsMetric {
    private String label;
    private long value;
}
