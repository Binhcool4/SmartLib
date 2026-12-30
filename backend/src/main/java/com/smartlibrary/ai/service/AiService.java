package com.smartlibrary.ai.service;

import com.smartlibrary.ai.dto.BookRecommendationDto;
import com.smartlibrary.ai.repository.SummaryCacheRepository;
import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.entity.Loan;
import com.smartlibrary.circulation.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class AiService {

    private final SummaryCacheRepository summaryCacheRepository;
    private final BookRepository bookRepository;
    private final LoanRepository loanRepository;

    @Transactional(readOnly = true)
    public List<BookRecommendationDto> getRecommendations(Long userId, int limit) {
        int safeLimit = Math.max(1, Math.min(12, limit));
        List<Book> activeBooks = bookRepository.findByActiveTrue();
        if (activeBooks.isEmpty()) {
            return List.of();
        }

        Set<Long> borrowedBookIds = new HashSet<>();
        Map<Long, Integer> categoryFreq = new HashMap<>();
        Map<String, Integer> authorFreq = new HashMap<>();

        if (userId != null) {
            List<Loan> userLoans = loanRepository.findByUserId(userId);
            for (Loan loan : userLoans) {
                Book b = loan.getBook();
                borrowedBookIds.add(b.getId());
                if (b.getCategory() != null) {
                    categoryFreq.merge(b.getCategory().getId(), 1, Integer::sum);
                }
                if (b.getAuthor() != null && !b.getAuthor().isBlank()) {
                    authorFreq.merge(b.getAuthor().trim().toLowerCase(), 1, Integer::sum);
                }
            }
        }

        boolean hasHistory = !borrowedBookIds.isEmpty();

        List<Book> candidates = activeBooks.stream()
                .filter(b -> !borrowedBookIds.contains(b.getId()))
                .toList();
        if (candidates.isEmpty()) {
            candidates = activeBooks;
        }

        record ScoredBook(Book book, int score, String reason, boolean personalized) {}

        List<ScoredBook> scored = new ArrayList<>();
        for (Book b : candidates) {
            if (hasHistory) {
                int catScore = (b.getCategory() != null) ? categoryFreq.getOrDefault(b.getCategory().getId(), 0) * 3 : 0;
                int authScore = (b.getAuthor() != null)
                        ? authorFreq.getOrDefault(b.getAuthor().trim().toLowerCase(), 0) * 2 : 0;
                int availBonus = b.getAvailableCopies() > 0 ? 1 : 0;
                int total = catScore + authScore + availBonus;
                String reason;
                boolean personalized = catScore > 0 || authScore > 0;
                if (catScore > 0) {
                    reason = "Cùng thể loại bạn đã mượn";
                } else if (authScore > 0) {
                    reason = "Cùng tác giả bạn quan tâm";
                } else {
                    reason = "Gợi ý khám phá thêm";
                }
                scored.add(new ScoredBook(b, total, reason, personalized));
            } else {
                int score = b.getAvailableCopies() > 0 ? 2 : 0;
                scored.add(new ScoredBook(b, score, "Sách nổi bật sẵn có", false));
            }
        }

        scored.sort(Comparator.comparingInt(ScoredBook::score).reversed()
                .thenComparing(sb -> sb.book().getId(), Comparator.reverseOrder()));

        return scored.stream()
                .limit(safeLimit)
                .map(sb -> {
                    Book b = sb.book();
                    return BookRecommendationDto.builder()
                            .id(b.getId())
                            .title(b.getTitle())
                            .author(b.getAuthor())
                            .categoryName(b.getCategory() != null ? b.getCategory().getName() : null)
                            .coverUrl(b.getCoverUrl())
                            .totalCopies(b.getTotalCopies())
                            .availableCopies(b.getAvailableCopies())
                            .reason(sb.reason())
                            .personalized(sb.personalized())
                            .build();
                })
                .toList();
    }
}
