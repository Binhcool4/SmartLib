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
import com.smartlibrary.common.exception.ResourceNotFoundException;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookRepository bookRepository;
    private final LoanRepository loanRepository;
    private final UserService userService;

    @Transactional(readOnly = true)
    public BookReviewsResponse getBookReviews(Long bookId) {
        if (!bookRepository.existsById(bookId)) {
            throw new ResourceNotFoundException("Không tìm thấy đầu sách với ID: " + bookId);
        }
        List<ReviewDto> reviews = reviewRepository.findByBookIdAndVisibleTrueOrderByCreatedAtDesc(bookId)
                .stream()
                .map(this::toDto)
                .toList();
        Double avg = reviewRepository.findAverageRatingByBookId(bookId);
        Double roundedAvg = avg == null ? null : Math.round(avg * 10.0) / 10.0;
        long total = reviewRepository.countByBookIdAndVisibleTrue(bookId);

        return BookReviewsResponse.builder()
                .averageRating(roundedAvg)
                .totalReviews(total)
                .reviews(reviews)
                .build();
    }

    @Transactional
    public ReviewDto createReview(Long userId, Long bookId, CreateReviewRequest request) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đầu sách với ID: " + bookId));
        User user = userService.findByIdOrThrow(userId);

        if (!loanRepository.existsByUserIdAndBookId(userId, bookId)) {
            throw BusinessException.unprocessable(
                    "REVIEW_REQUIRES_LOAN",
                    "Chỉ độc giả đã từng mượn đầu sách này mới có thể gửi đánh giá"
            );
        }

        if (reviewRepository.existsByUserIdAndBookId(userId, bookId)) {
            throw BusinessException.conflict(
                    "ALREADY_REVIEWED",
                    "Bạn đã gửi đánh giá cho đầu sách này trước đó"
            );
        }

        String sanitizedComment = request.getComment() == null ? null : request.getComment().trim();
        Review review = Review.builder()
                .user(user)
                .book(book)
                .rating(request.getRating())
                .comment(sanitizedComment == null || sanitizedComment.isEmpty() ? null : sanitizedComment)
                .visible(true)
                .build();

        return toDto(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public Page<ReviewDto> listAllReviews(Long bookId, Integer rating, Boolean visible, String keyword, Pageable pageable) {
        return reviewRepository.searchReviews(
                bookId,
                rating,
                visible,
                keyword == null ? null : keyword.trim(),
                pageable
        ).map(this::toDto);
    }

    @Transactional
    public ReviewDto updateVisibility(Long reviewId, boolean visible) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đánh giá với ID: " + reviewId));
        review.setVisible(visible);
        return toDto(reviewRepository.save(review));
    }

    public ReviewDto toDto(Review review) {
        return ReviewDto.builder()
                .id(review.getId())
                .bookId(review.getBook().getId())
                .bookTitle(review.getBook().getTitle())
                .userId(review.getUser().getId())
                .userFullName(review.getUser().getFullName())
                .userEmail(review.getUser().getEmail())
                .rating(review.getRating())
                .comment(review.getComment())
                .visible(review.isVisible())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
