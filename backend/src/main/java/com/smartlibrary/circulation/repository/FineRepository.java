package com.smartlibrary.circulation.repository;

import com.smartlibrary.circulation.entity.Fine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FineRepository extends JpaRepository<Fine, Long> {
    boolean existsByLoanUserIdAndPaidFalse(Long userId);

    Optional<Fine> findByLoanId(Long loanId);
}
