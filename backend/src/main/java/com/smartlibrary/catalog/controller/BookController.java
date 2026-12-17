package com.smartlibrary.catalog.controller;

import com.smartlibrary.catalog.service.BookService;
import com.smartlibrary.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {
    private final BookService bookService;

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("Catalog module ready");
    }
}
