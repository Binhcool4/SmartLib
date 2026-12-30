package com.smartlibrary.analytics.dto;

import com.smartlibrary.circulation.dto.LoanDto;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class OverdueAlertsDto {
    private List<LoanDto> overdueLoans;
    private List<LoanDto> dueSoonLoans;
}
