package com.smartlibrary.catalog.repository;

import com.smartlibrary.catalog.entity.Review;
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
}
