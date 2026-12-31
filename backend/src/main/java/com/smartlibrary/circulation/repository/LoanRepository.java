package com.smartlibrary.circulation.repository;

import com.smartlibrary.circulation.entity.Loan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    long countByUserIdAndStatusIn(Long userId, Collection<String> statuses);

    boolean existsByUserIdAndBookIdAndStatusIn(Long userId, Long bookId, Collection<String> statuses);

    boolean existsByUserIdAndBookId(Long userId, Long bookId);

    long countByStatusIn(Collection<String> statuses);

    long countByStatus(String status);

    long countByStatusAndDueAtBetween(String status, Instant start, Instant end);

    long countByBorrowedAtBetween(Instant start, Instant end);

    long countByReturnedAtBetween(Instant start, Instant end);

    List<Loan> findByStatusOrderByDueAtAsc(String status);

    List<Loan> findByStatusAndDueAtBetweenOrderByDueAtAsc(String status, Instant start, Instant end);

    List<Loan> findByUserId(Long userId);

    @Query("""
            SELECT l FROM Loan l
            JOIN l.book b
            WHERE l.user.id = :userId
              AND (:status IS NULL OR :status = '' OR UPPER(l.status) = UPPER(:status))
            """)
    Page<Loan> findByUserAndStatus(
            @Param("userId") Long userId,
            @Param("status") String status,
            Pageable pageable
    );

    @Query("""
            SELECT l FROM Loan l
            JOIN l.user u
            JOIN l.book b
            WHERE (:status IS NULL OR :status = '' OR UPPER(l.status) = UPPER(:status))
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(b.title) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<Loan> searchLoans(
            @Param("status") String status,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @Modifying
    @Query("UPDATE Loan l SET l.status = 'OVERDUE' WHERE l.status = 'BORROWED' AND l.returnedAt IS NULL AND l.dueAt < :now")
    int markOverdueLoans(@Param("now") Instant now);
}
