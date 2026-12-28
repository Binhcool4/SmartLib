package com.smartlibrary.catalog.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookDto {
    private Long id;
    private String title;
    private String author;
    private String isbn;
    private Long categoryId;
    private String categoryName;
    private int totalCopies;
    private int availableCopies;
    private String coverUrl;
    private String description;
    private String tags;
    private boolean active;
    private Double averageRating;
    private long reviewCount;
    private Instant createdAt;
}
