package com.smartlibrary.catalog.service;

import com.smartlibrary.catalog.dto.BookDto;
import com.smartlibrary.catalog.dto.BookRequest;
import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.entity.Category;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.catalog.repository.ReviewRepository;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final CategoryService categoryService;
    private final ReviewRepository reviewRepository;
    private final MinioStorageService minioStorageService;

    @Transactional(readOnly = true)
    public Page<BookDto> searchBooks(String keyword, Long categoryId, boolean availableOnly, boolean includeInactive, Pageable pageable) {
        String normalizedKeyword = StringUtils.hasText(keyword) ? keyword.trim() : null;
        return bookRepository.searchBooks(normalizedKeyword, categoryId, availableOnly, includeInactive, pageable)
                .map(this::toDto);
    }

    @Transactional(readOnly = true)
    public BookDto getById(Long id, boolean includeInactive) {
        Book book = findByIdOrThrow(id);
        if (!includeInactive && !book.isActive()) {
            throw new ResourceNotFoundException("Không tìm thấy đầu sách với ID: " + id);
        }
        return toDto(book);
    }

    @Transactional
    public BookDto create(BookRequest request, MultipartFile coverFile) {
        String isbn = normalizeIsbn(request.getIsbn());
        if (isbn != null && bookRepository.existsByIsbnIgnoreCase(isbn)) {
            throw BusinessException.conflict("ISBN_ALREADY_EXISTS", "Mã ISBN '" + isbn + "' đã tồn tại");
        }

        Category category = request.getCategoryId() != null
                ? categoryService.findByIdOrThrow(request.getCategoryId())
                : null;

        String coverUrl = trimToNull(request.getCoverUrl());
        if (coverFile != null && !coverFile.isEmpty()) {
            coverUrl = minioStorageService.uploadCover(coverFile);
        }

        Book book = Book.builder()
                .title(request.getTitle().trim())
                .author(request.getAuthor().trim())
                .isbn(isbn)
                .category(category)
                .totalCopies(request.getTotalCopies())
                .availableCopies(request.getTotalCopies())
                .coverUrl(coverUrl)
                .description(trimToNull(request.getDescription()))
                .tags(trimToNull(request.getTags()))
                .active(request.getActive() == null || request.getActive())
                .build();

        return toDto(bookRepository.save(book));
    }

    @Transactional
    public BookDto update(Long id, BookRequest request, MultipartFile coverFile) {
        Book book = findByIdOrThrow(id);

        String isbn = normalizeIsbn(request.getIsbn());
        if (isbn != null && bookRepository.existsByIsbnIgnoreCaseAndIdNot(isbn, id)) {
            throw BusinessException.conflict("ISBN_ALREADY_EXISTS", "Mã ISBN '" + isbn + "' đã tồn tại");
        }

        int borrowedCopies = book.getTotalCopies() - book.getAvailableCopies();
        if (request.getTotalCopies() < borrowedCopies) {
            throw BusinessException.unprocessable(
                    "INVALID_TOTAL_COPIES",
                    "Tổng số bản sao (" + request.getTotalCopies() + ") không thể nhỏ hơn số bản đang được mượn (" + borrowedCopies + ")"
            );
        }

        Category category = request.getCategoryId() != null
                ? categoryService.findByIdOrThrow(request.getCategoryId())
                : null;

        if (coverFile != null && !coverFile.isEmpty()) {
            book.setCoverUrl(minioStorageService.uploadCover(coverFile));
        } else if (request.getCoverUrl() != null) {
            book.setCoverUrl(trimToNull(request.getCoverUrl()));
        }

        book.setTitle(request.getTitle().trim());
        book.setAuthor(request.getAuthor().trim());
        book.setIsbn(isbn);
        book.setCategory(category);
        book.setTotalCopies(request.getTotalCopies());
        book.setAvailableCopies(request.getTotalCopies() - borrowedCopies);
        book.setDescription(trimToNull(request.getDescription()));
        book.setTags(trimToNull(request.getTags()));
        if (request.getActive() != null) {
            book.setActive(request.getActive());
        }

        return toDto(bookRepository.save(book));
    }

    @Transactional
    public BookDto softDelete(Long id) {
        Book book = findByIdOrThrow(id);
        int borrowedCopies = book.getTotalCopies() - book.getAvailableCopies();
        if (borrowedCopies > 0) {
            throw BusinessException.unprocessable(
                    "BOOK_CURRENTLY_BORROWED",
                    "Không thể ẩn đầu sách khi đang có " + borrowedCopies + " bản chưa được trả"
            );
        }
        book.setActive(false);
        return toDto(bookRepository.save(book));
    }

    @Transactional
    public BookDto restore(Long id) {
        Book book = findByIdOrThrow(id);
        book.setActive(true);
        return toDto(bookRepository.save(book));
    }

    public Book findByIdOrThrow(Long id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đầu sách với ID: " + id));
    }

    public BookDto toDto(Book book) {
        Double avgRating = reviewRepository.findAverageRatingByBookId(book.getId());
        long reviewCount = reviewRepository.countByBookIdAndVisibleTrue(book.getId());
        return BookDto.builder()
                .id(book.getId())
                .title(book.getTitle())
                .author(book.getAuthor())
                .isbn(book.getIsbn())
                .categoryId(book.getCategory() != null ? book.getCategory().getId() : null)
                .categoryName(book.getCategory() != null ? book.getCategory().getName() : null)
                .totalCopies(book.getTotalCopies())
                .availableCopies(book.getAvailableCopies())
                .coverUrl(book.getCoverUrl())
                .description(book.getDescription())
                .tags(book.getTags())
                .active(book.isActive())
                .averageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : null)
                .reviewCount(reviewCount)
                .createdAt(book.getCreatedAt())
                .build();
    }

    private String normalizeIsbn(String isbn) {
        if (!StringUtils.hasText(isbn)) {
            return null;
        }
        return isbn.trim().toUpperCase();
    }

    private String trimToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
