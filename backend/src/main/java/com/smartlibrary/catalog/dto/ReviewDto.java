package com.smartlibrary.catalog.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class ReviewDto {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private Long userId;
    private String userFullName;
    private String userEmail;
    private int rating;
    private String comment;
    private boolean visible;
    private Instant createdAt;
}
