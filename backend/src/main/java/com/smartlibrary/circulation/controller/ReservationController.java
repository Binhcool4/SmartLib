package com.smartlibrary.circulation.controller;

import com.smartlibrary.circulation.dto.CreateReservationRequest;
import com.smartlibrary.circulation.dto.ReservationDto;
import com.smartlibrary.circulation.service.ReservationService;
import com.smartlibrary.common.response.ApiResponse;
import com.smartlibrary.common.security.CustomUserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    @PreAuthorize("hasRole('READER')")
    public ResponseEntity<ApiResponse<ReservationDto>> create(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateReservationRequest request
    ) {
        ReservationDto created = reservationService.createReservation(principal.getId(), request.getBookId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Đặt trước giữ chỗ thành công", created));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('READER', 'LIBRARIAN', 'ADMIN')")
    public ApiResponse<ReservationDto> cancel(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id
    ) {
        boolean isStaff = "ADMIN".equalsIgnoreCase(principal.getRole())
                || "LIBRARIAN".equalsIgnoreCase(principal.getRole());
        return ApiResponse.ok(
                "Đã hủy yêu cầu đặt trước",
                reservationService.cancelReservation(principal.getId(), isStaff, id)
        );
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('READER')")
    public ApiResponse<List<ReservationDto>> getMyReservations(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ApiResponse.ok(reservationService.getMyReservations(principal.getId()));
    }
}
