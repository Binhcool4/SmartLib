package com.smartlibrary.identity.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {
    @Size(min = 1, max = 255, message = "Họ tên phải từ 1 đến 255 ký tự")
    private String fullName;

    private String currentPassword;

    @Size(min = 8, max = 72, message = "Mật khẩu mới phải từ 8 đến 72 ký tự")
    private String newPassword;
}
