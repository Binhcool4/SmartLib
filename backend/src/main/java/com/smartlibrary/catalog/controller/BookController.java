package com.smartlibrary.catalog.controller;

import com.smartlibrary.catalog.dto.BookDto;
import com.smartlibrary.catalog.service.BookService;
import com.smartlibrary.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("Catalog module ready");
    }

    @GetMapping
    public ApiResponse<Page<BookDto>> searchBooks(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "false") boolean availableOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir
    ) {
        String safeSort = switch (sortBy) {
            case "title", "author", "availableCopies", "createdAt" -> sortBy;
            default -> "createdAt";
        };
        Sort sort = "asc".equalsIgnoreCase(sortDir) ? Sort.by(safeSort).ascending() : Sort.by(safeSort).descending();
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), sort);
        return ApiResponse.ok(bookService.searchBooks(keyword, categoryId, availableOnly, false, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<BookDto> getBookById(@PathVariable Long id) {
        return ApiResponse.ok(bookService.getById(id, false));
    }
}
