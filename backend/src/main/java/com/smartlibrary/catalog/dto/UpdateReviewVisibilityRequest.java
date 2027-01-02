package com.smartlibrary.catalog.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateReviewVisibilityRequest {
    @NotNull(message = "Trạng thái hiển thị là bắt buộc")
    private Boolean visible;
}
