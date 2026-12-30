package com.smartlibrary.analytics.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoanTrendPointDto {
    private String label;
    private long borrowed;
    private long returned;
}
