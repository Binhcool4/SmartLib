package com.smartlibrary.catalog.service;

import com.smartlibrary.catalog.dto.BookReviewsResponse;
import com.smartlibrary.catalog.dto.CreateReviewRequest;
import com.smartlibrary.catalog.dto.ReviewDto;
import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.entity.Review;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.catalog.repository.ReviewRepository;
import com.smartlibrary.circulation.repository.LoanRepository;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private BookRepository bookRepository;
    @Mock
    private LoanRepository loanRepository;
    @Mock
    private UserService userService;

    private ReviewService reviewService;

    @BeforeEach
    void setUp() {
        reviewService = new ReviewService(reviewRepository, bookRepository, loanRepository, userService);
    }

    @Test
    void createReview_success_savesVisibleReview() {
        User reader = User.builder().id(10L).fullName("Nguyễn Minh").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("Clean Code").active(true).build();
        CreateReviewRequest req = new CreateReviewRequest();
        req.setRating(5);
        req.setComment("  Sách rất hay!  ");

        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(loanRepository.existsByUserIdAndBookId(10L, 1L)).thenReturn(true);
        when(reviewRepository.existsByUserIdAndBookId(10L, 1L)).thenReturn(false);
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
            Review r = inv.getArgument(0);
            r.setId(55L);
            return r;
        });

        ReviewDto dto = reviewService.createReview(10L, 1L, req);

        assertEquals(55L, dto.getId());
        assertEquals(5, dto.getRating());
        assertEquals("Sách rất hay!", dto.getComment());
        assertTrue(dto.isVisible());
    }

    @Test
    void createReview_neverBorrowed_throwsUnprocessable() {
        User reader = User.builder().id(10L).fullName("Nguyễn Minh").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("Clean Code").active(true).build();
        CreateReviewRequest req = new CreateReviewRequest();
        req.setRating(4);

        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(loanRepository.existsByUserIdAndBookId(10L, 1L)).thenReturn(false);

        BusinessException ex = assertThrows(BusinessException.class, () -> reviewService.createReview(10L, 1L, req));
        assertEquals("REVIEW_REQUIRES_LOAN", ex.getErrorCode());
    }

    @Test
    void createReview_duplicate_throwsConflict() {
        User reader = User.builder().id(10L).fullName("Nguyễn Minh").role("READER").active(true).build();
        Book book = Book.builder().id(1L).title("Clean Code").active(true).build();
        CreateReviewRequest req = new CreateReviewRequest();
        req.setRating(3);

        when(bookRepository.findById(1L)).thenReturn(Optional.of(book));
        when(userService.findByIdOrThrow(10L)).thenReturn(reader);
        when(loanRepository.existsByUserIdAndBookId(10L, 1L)).thenReturn(true);
        when(reviewRepository.existsByUserIdAndBookId(10L, 1L)).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> reviewService.createReview(10L, 1L, req));
        assertEquals("ALREADY_REVIEWED", ex.getErrorCode());
    }

    @Test
    void getBookReviews_returnsRoundedAverageAndVisibleList() {
        User reader = User.builder().id(10L).fullName("Nguyễn Minh").build();
        Book book = Book.builder().id(1L).title("Clean Code").build();
        Review review = Review.builder().id(55L).user(reader).book(book).rating(5).comment("Tốt").visible(true).build();

        when(bookRepository.existsById(1L)).thenReturn(true);
        when(reviewRepository.findByBookIdAndVisibleTrueOrderByCreatedAtDesc(1L)).thenReturn(List.of(review));
        when(reviewRepository.findAverageRatingByBookId(1L)).thenReturn(4.666);
        when(reviewRepository.countByBookIdAndVisibleTrue(1L)).thenReturn(3L);

        BookReviewsResponse res = reviewService.getBookReviews(1L);

        assertEquals(4.7, res.getAverageRating());
        assertEquals(3L, res.getTotalReviews());
        assertEquals(1, res.getReviews().size());
    }

    @Test
    void updateVisibility_hidesReviewSuccessfully() {
        User reader = User.builder().id(10L).fullName("Nguyễn Minh").build();
        Book book = Book.builder().id(1L).title("Clean Code").build();
        Review review = Review.builder().id(55L).user(reader).book(book).rating(2).visible(true).build();

        when(reviewRepository.findById(55L)).thenReturn(Optional.of(review));
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> inv.getArgument(0));

        ReviewDto dto = reviewService.updateVisibility(55L, false);

        assertFalse(dto.isVisible());
    }
}
