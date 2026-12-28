package com.smartlibrary.identity.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateUserStatusRequest {
    @NotNull(message = "Trạng thái active không được để trống")
    private Boolean active;
}
