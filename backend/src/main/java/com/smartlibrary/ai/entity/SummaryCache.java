package com.smartlibrary.ai.entity;

import com.smartlibrary.catalog.entity.Book;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "summary_cache")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SummaryCache {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false, unique = true)
    private Book book;

    @Column(name = "summary_text", nullable = false, columnDefinition = "LONGTEXT")
    private String summaryText;

    @Builder.Default
    @Column(name = "updated_at")
    private Instant updatedAt = Instant.now();
}
