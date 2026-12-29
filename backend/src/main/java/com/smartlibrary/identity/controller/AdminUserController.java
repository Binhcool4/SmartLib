package com.smartlibrary.identity.controller;

import com.smartlibrary.common.response.ApiResponse;
import com.smartlibrary.common.security.CustomUserPrincipal;
import com.smartlibrary.identity.dto.CreateStaffRequest;
import com.smartlibrary.identity.dto.UpdateUserStatusRequest;
import com.smartlibrary.identity.dto.UserProfileDto;
import com.smartlibrary.identity.service.UserService;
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
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserService userService;

    @GetMapping
    public ApiResponse<Page<UserProfileDto>> listUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by("createdAt").descending());
        return ApiResponse.ok(userService.listUsers(role, active, keyword, pageable));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<UserProfileDto>> createLibrarian(@Valid @RequestBody CreateStaffRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo tài khoản Thủ thư thành công", userService.createLibrarian(request)));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<UserProfileDto> updateStatus(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        return ApiResponse.ok(
                Boolean.TRUE.equals(request.getActive()) ? "Đã mở khóa tài khoản" : "Đã khóa tài khoản",
                userService.updateUserStatus(principal.getId(), id, Boolean.TRUE.equals(request.getActive()))
        );
    }
}
