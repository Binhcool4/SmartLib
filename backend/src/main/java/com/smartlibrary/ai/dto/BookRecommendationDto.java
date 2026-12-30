package com.smartlibrary.ai.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class BookRecommendationDto {
    private Long id;
    private String title;
    private String author;
    private String categoryName;
    private String coverUrl;
    private int totalCopies;
    private int availableCopies;
    private String reason;
    private boolean personalized;
}
