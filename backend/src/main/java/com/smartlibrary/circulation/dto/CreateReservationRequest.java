package com.smartlibrary.circulation.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateReservationRequest {
    @NotNull(message = "bookId là bắt buộc")
    private Long bookId;
}
