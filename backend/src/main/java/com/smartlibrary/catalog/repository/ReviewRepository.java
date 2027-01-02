package com.smartlibrary.catalog.repository;

import com.smartlibrary.catalog.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.book.id = :bookId AND r.visible = true")
    Double findAverageRatingByBookId(@Param("bookId") Long bookId);

    long countByBookIdAndVisibleTrue(Long bookId);

    List<Review> findByBookIdAndVisibleTrueOrderByCreatedAtDesc(Long bookId);

    boolean existsByUserIdAndBookId(Long userId, Long bookId);

    @Query("""
            SELECT r FROM Review r
            JOIN r.book b
            JOIN r.user u
            WHERE (:bookId IS NULL OR b.id = :bookId)
              AND (:rating IS NULL OR r.rating = :rating)
              AND (:visible IS NULL OR r.visible = :visible)
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(b.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(r.comment, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Review> searchReviews(
            @Param("bookId") Long bookId,
            @Param("rating") Integer rating,
            @Param("visible") Boolean visible,
            @Param("keyword") String keyword,
            Pageable pageable
    );
}
