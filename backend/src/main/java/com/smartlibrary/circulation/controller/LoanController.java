package com.smartlibrary.circulation.controller;

import com.smartlibrary.circulation.service.LoanService;
import com.smartlibrary.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
public class LoanController {
    private final LoanService loanService;

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("Circulation module ready");
    }
}
