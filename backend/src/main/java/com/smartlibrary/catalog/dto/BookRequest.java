package com.smartlibrary.catalog.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class BookRequest {
    @NotBlank(message = "Tên sách không được để trống")
    @Size(max = 255, message = "Tên sách tối đa 255 ký tự")
    private String title;

    @NotBlank(message = "Tác giả không được để trống")
    @Size(max = 255, message = "Tên tác giả tối đa 255 ký tự")
    private String author;

    @Size(max = 50, message = "ISBN tối đa 50 ký tự")
    private String isbn;

    private Long categoryId;

    @Min(value = 1, message = "Tổng số bản sao phải lớn hơn hoặc bằng 1")
    private int totalCopies = 1;

    @Size(max = 500, message = "Đường dẫn ảnh bìa tối đa 500 ký tự")
    private String coverUrl;

    private String description;

    @Size(max = 500, message = "Từ khóa tags tối đa 500 ký tự")
    private String tags;

    private Boolean active = true;
}
