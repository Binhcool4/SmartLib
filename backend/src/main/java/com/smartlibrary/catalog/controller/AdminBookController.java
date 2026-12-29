package com.smartlibrary.catalog.controller;

import com.smartlibrary.catalog.dto.BookDto;
import com.smartlibrary.catalog.dto.BookRequest;
import com.smartlibrary.catalog.service.BookService;
import com.smartlibrary.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/books")
@PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
@RequiredArgsConstructor
public class AdminBookController {

    private final BookService bookService;

    @GetMapping
    public ApiResponse<Page<BookDto>> listAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "false") boolean availableOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), Sort.by("createdAt").descending());
        return ApiResponse.ok(bookService.searchBooks(keyword, categoryId, availableOnly, true, pageable));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<BookDto>> createJson(@Valid @RequestBody BookRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Thêm đầu sách thành công", bookService.create(request, null)));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<BookDto>> createMultipart(
            @Valid @RequestPart("book") BookRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile cover
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Thêm đầu sách thành công", bookService.create(request, cover)));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ApiResponse<BookDto> updateJson(
            @PathVariable Long id,
            @Valid @RequestBody BookRequest request
    ) {
        return ApiResponse.ok("Cập nhật đầu sách thành công", bookService.update(id, request, null));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<BookDto> updateMultipart(
            @PathVariable Long id,
            @Valid @RequestPart("book") BookRequest request,
            @RequestPart(value = "cover", required = false) MultipartFile cover
    ) {
        return ApiResponse.ok("Cập nhật đầu sách thành công", bookService.update(id, request, cover));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<BookDto> softDelete(@PathVariable Long id) {
        return ApiResponse.ok("Đã ẩn đầu sách", bookService.softDelete(id));
    }

    @PatchMapping("/{id}/restore")
    public ApiResponse<BookDto> restore(@PathVariable Long id) {
        return ApiResponse.ok("Đã hiển thị lại đầu sách", bookService.restore(id));
    }
}
