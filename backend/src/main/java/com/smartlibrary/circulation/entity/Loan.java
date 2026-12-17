package com.smartlibrary.circulation.entity;

import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.identity.entity.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "loans")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Loan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Builder.Default
    @Column(name = "borrowed_at")
    private Instant borrowedAt = Instant.now();

    @Column(name = "due_at", nullable = false)
    private Instant dueAt;

    @Column(name = "returned_at")
    private Instant returnedAt;

    @Builder.Default
    @Column(name = "renew_count", nullable = false)
    private int renewCount = 0;

    @Builder.Default
    @Column(nullable = false)
    private String status = "BORROWED";
}
