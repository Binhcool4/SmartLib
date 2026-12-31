package com.smartlibrary.catalog.controller;

import com.smartlibrary.catalog.dto.BookReviewsResponse;
import com.smartlibrary.catalog.dto.CreateReviewRequest;
import com.smartlibrary.catalog.dto.ReviewDto;
import com.smartlibrary.catalog.service.ReviewService;
import com.smartlibrary.common.response.ApiResponse;
import com.smartlibrary.common.security.CustomUserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books/{bookId}/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping
    public ApiResponse<BookReviewsResponse> getReviews(@PathVariable Long bookId) {
        return ApiResponse.ok(reviewService.getBookReviews(bookId));
    }

    @PostMapping
    @PreAuthorize("hasRole('READER')")
    public ResponseEntity<ApiResponse<ReviewDto>> createReview(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long bookId,
            @Valid @RequestBody CreateReviewRequest request
    ) {
        ReviewDto created = reviewService.createReview(principal.getId(), bookId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Gửi đánh giá thành công", created));
    }
}
