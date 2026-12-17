package com.smartlibrary.ai.repository;

import com.smartlibrary.ai.entity.SummaryCache;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SummaryCacheRepository extends JpaRepository<SummaryCache, Long> {
    Optional<SummaryCache> findByBookId(Long bookId);
}
