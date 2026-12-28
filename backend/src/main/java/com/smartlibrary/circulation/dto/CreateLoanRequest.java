package com.smartlibrary.circulation.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateLoanRequest {
    @NotNull(message = "Vui lòng chọn đầu sách cần mượn")
    private Long bookId;

    // Optional: chi danh cho ADMIN khi lap phieu muon tai quay cho doc gia cu the
    private Long userId;
}
