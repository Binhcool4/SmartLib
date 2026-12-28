package com.smartlibrary.catalog.service;

import com.smartlibrary.catalog.dto.BookDto;
import com.smartlibrary.catalog.dto.BookRequest;
import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.catalog.repository.ReviewRepository;
import com.smartlibrary.common.exception.BusinessException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookServiceTest {

    @Mock
    private BookRepository bookRepository;
    @Mock
    private CategoryService categoryService;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private MinioStorageService minioStorageService;

    private BookService bookService;

    @BeforeEach
    void setUp() {
        bookService = new BookService(bookRepository, categoryService, reviewRepository, minioStorageService);
    }

    @Test
    void update_totalCopiesLessThanBorrowed_throwsUnprocessable() {
        Book existing = Book.builder()
                .id(1L)
                .title("Clean Code")
                .author("Robert C. Martin")
                .totalCopies(5)
                .availableCopies(2) // 3 copies currently borrowed
                .active(true)
                .build();

        BookRequest req = new BookRequest();
        req.setTitle("Clean Code");
        req.setAuthor("Robert C. Martin");
        req.setTotalCopies(2);

        when(bookRepository.findById(1L)).thenReturn(Optional.of(existing));

        BusinessException ex = assertThrows(BusinessException.class, () -> bookService.update(1L, req, null));
        assertEquals("INVALID_TOTAL_COPIES", ex.getErrorCode());
    }

    @Test
    void update_totalCopiesIncreased_adjustsAvailableCopiesAccurately() {
        Book existing = Book.builder()
                .id(1L)
                .title("Clean Code")
                .author("Robert C. Martin")
                .totalCopies(5)
                .availableCopies(2) // 3 borrowed
                .active(true)
                .build();

        BookRequest req = new BookRequest();
        req.setTitle("Clean Code (Updated)");
        req.setAuthor("Robert C. Martin");
        req.setTotalCopies(8);

        when(bookRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(bookRepository.save(any(Book.class))).thenAnswer(inv -> inv.getArgument(0));
        when(reviewRepository.findAverageRatingByBookId(1L)).thenReturn(4.5);
        when(reviewRepository.countByBookIdAndVisibleTrue(1L)).thenReturn(2L);

        BookDto dto = bookService.update(1L, req, null);
        assertEquals(8, dto.getTotalCopies());
        assertEquals(5, dto.getAvailableCopies());
        assertEquals(4.5, dto.getAverageRating());
    }

    @Test
    void softDelete_bookCurrentlyBorrowed_throwsUnprocessable() {
        Book existing = Book.builder()
                .id(2L)
                .title("DDIA")
                .author("Martin Kleppmann")
                .totalCopies(3)
                .availableCopies(2)
                .active(true)
                .build();

        when(bookRepository.findById(2L)).thenReturn(Optional.of(existing));

        BusinessException ex = assertThrows(BusinessException.class, () -> bookService.softDelete(2L));
        assertEquals("BOOK_CURRENTLY_BORROWED", ex.getErrorCode());
    }
}
