package com.smartlibrary.identity.repository;

import com.smartlibrary.identity.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByRoleAndActiveTrue(String role);

    @Query("""
            SELECT u FROM User u
            WHERE (:role IS NULL OR :role = '' OR UPPER(u.role) = UPPER(:role))
              AND (:active IS NULL OR u.active = :active)
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<User> searchUsers(
            @Param("role") String role,
            @Param("active") Boolean active,
            @Param("keyword") String keyword,
            Pageable pageable
    );
}
