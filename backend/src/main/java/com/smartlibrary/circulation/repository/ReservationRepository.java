package com.smartlibrary.circulation.repository;

import com.smartlibrary.circulation.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    boolean existsByUserIdAndBookIdAndStatusIn(Long userId, Long bookId, Collection<String> statuses);

    @Query("SELECT COALESCE(MAX(r.queuePosition), 0) FROM Reservation r WHERE r.book.id = :bookId AND r.status IN :statuses")
    int findMaxQueuePosition(@Param("bookId") Long bookId, @Param("statuses") Collection<String> statuses);

    List<Reservation> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Reservation> findByBookIdAndStatusOrderByQueuePositionAsc(Long bookId, String status);

    long countByBookIdAndStatusIn(Long bookId, Collection<String> statuses);
}
