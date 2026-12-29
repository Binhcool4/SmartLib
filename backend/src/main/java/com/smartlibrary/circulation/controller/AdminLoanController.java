package com.smartlibrary.circulation.controller;

import com.smartlibrary.circulation.dto.LoanDto;
import com.smartlibrary.circulation.service.LoanService;
import com.smartlibrary.common.response.ApiResponse;
import com.smartlibrary.identity.dto.UserProfileDto;
import com.smartlibrary.identity.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/loans")
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
@RequiredArgsConstructor
public class AdminLoanController {

    private final LoanService loanService;
    private final UserService userService;

    @GetMapping
    public ApiResponse<Page<LoanDto>> listAll(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by("borrowedAt").descending());
        return ApiResponse.ok(loanService.listAllLoans(status, keyword, pageable));
    }

    @GetMapping("/readers")
    public ApiResponse<Page<UserProfileDto>> listActiveReaders(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size
    ) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by("fullName").ascending());
        return ApiResponse.ok(userService.listUsers("READER", true, keyword, pageable));
    }

    @PostMapping("/{id}/return")
    public ApiResponse<LoanDto> returnBook(@PathVariable Long id) {
        return ApiResponse.ok("Ghi nhận trả sách thành công", loanService.returnBook(id));
    }
}
