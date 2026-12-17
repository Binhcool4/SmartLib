package com.smartlibrary.catalog.dto;

import lombok.Data;

@Data
public class BookDto {
    private Long id;
    private String title;
    private String author;
    private String isbn;
    private String categoryName;
    private int totalCopies;
    private int availableCopies;
    private String coverUrl;
}
