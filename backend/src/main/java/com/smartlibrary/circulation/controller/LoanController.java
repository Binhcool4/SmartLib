package com.smartlibrary.circulation.controller;

import com.smartlibrary.circulation.dto.CreateLoanRequest;
import com.smartlibrary.circulation.dto.LoanDto;
import com.smartlibrary.circulation.service.LoanService;
import com.smartlibrary.common.response.ApiResponse;
import com.smartlibrary.common.security.CustomUserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/loans")
@RequiredArgsConstructor
public class LoanController {

    private final LoanService loanService;

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("Circulation module ready");
    }

    @PostMapping
    public ResponseEntity<ApiResponse<LoanDto>> borrow(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateLoanRequest request
    ) {
        boolean isStaff = "ADMIN".equalsIgnoreCase(principal.getRole())
                || "LIBRARIAN".equalsIgnoreCase(principal.getRole());
        LoanDto loan = loanService.borrowBook(principal.getId(), isStaff, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo phiếu mượn thành công", loan));
    }

    @PostMapping("/{id}/return")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    public ApiResponse<LoanDto> returnBook(@PathVariable Long id) {
        return ApiResponse.ok("Ghi nhận trả sách thành công", loanService.returnBook(id));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('READER')")
    public ApiResponse<Page<LoanDto>> getMyLoans(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by("borrowedAt").descending());
        return ApiResponse.ok(loanService.getMyLoans(principal.getId(), status, pageable));
    }
}
