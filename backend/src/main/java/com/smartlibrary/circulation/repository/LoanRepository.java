package com.smartlibrary.circulation.repository;

import com.smartlibrary.circulation.entity.Loan;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoanRepository extends JpaRepository<Loan, Long> {
}
