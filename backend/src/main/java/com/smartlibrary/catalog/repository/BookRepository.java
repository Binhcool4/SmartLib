package com.smartlibrary.catalog.repository;

import com.smartlibrary.catalog.entity.Book;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    boolean existsByIsbnIgnoreCase(String isbn);

    boolean existsByIsbnIgnoreCaseAndIdNot(String isbn, Long id);

    long countByCategoryId(Long categoryId);

    long countByActiveTrue();

    List<Book> findByActiveTrue();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Book b WHERE b.id = :id")
    Optional<Book> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            SELECT b FROM Book b
            LEFT JOIN b.category c
            WHERE (:includeInactive = true OR b.active = true)
              AND (:categoryId IS NULL OR c.id = :categoryId)
              AND (:availableOnly = false OR b.availableCopies > 0)
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(b.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(b.author) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(b.isbn, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(b.tags, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Book> searchBooks(
            @Param("keyword") String keyword,
            @Param("categoryId") Long categoryId,
            @Param("availableOnly") boolean availableOnly,
            @Param("includeInactive") boolean includeInactive,
            Pageable pageable
    );
}
