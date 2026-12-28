package com.smartlibrary.catalog.controller;

import com.smartlibrary.catalog.dto.CategoryDto;
import com.smartlibrary.catalog.service.CategoryService;
import com.smartlibrary.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ApiResponse<List<CategoryDto>> getAll() {
        return ApiResponse.ok(categoryService.getAll());
    }
}
