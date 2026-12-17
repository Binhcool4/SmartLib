package com.smartlibrary.circulation.dto;

import lombok.Data;
import java.time.Instant;

@Data
public class LoanDto {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private Instant borrowedAt;
    private Instant dueAt;
    private String status;
}
