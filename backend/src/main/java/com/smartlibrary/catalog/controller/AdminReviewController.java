package com.smartlibrary.catalog.controller;

import com.smartlibrary.catalog.dto.ReviewDto;
import com.smartlibrary.catalog.dto.UpdateReviewVisibilityRequest;
import com.smartlibrary.catalog.service.ReviewService;
import com.smartlibrary.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/reviews")
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
@RequiredArgsConstructor
public class AdminReviewController {

    private final ReviewService reviewService;

    @GetMapping
    public ApiResponse<Page<ReviewDto>> listReviews(
            @RequestParam(required = false) Long bookId,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) Boolean visible,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(100, Math.max(1, size)),
                Sort.by("createdAt").descending()
        );
        return ApiResponse.ok(reviewService.listAllReviews(bookId, rating, visible, keyword, pageable));
    }

    @PatchMapping("/{id}/visibility")
    public ApiResponse<ReviewDto> updateVisibility(
            @PathVariable Long id,
            @Valid @RequestBody UpdateReviewVisibilityRequest request
    ) {
        boolean visible = Boolean.TRUE.equals(request.getVisible());
        return ApiResponse.ok(
                visible ? "Đã hiển thị lại đánh giá" : "Đã ẩn đánh giá vi phạm",
                reviewService.updateVisibility(id, visible)
        );
    }
}
