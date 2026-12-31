package com.smartlibrary.catalog.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class BookReviewsResponse {
    private Double averageRating;
    private long totalReviews;
    private List<ReviewDto> reviews;
}
