package com.smartlibrary.ai.service;

import com.smartlibrary.ai.dto.BookRecommendationDto;
import com.smartlibrary.ai.repository.SummaryCacheRepository;
import com.smartlibrary.catalog.entity.Book;
import com.smartlibrary.catalog.entity.Category;
import com.smartlibrary.catalog.repository.BookRepository;
import com.smartlibrary.circulation.entity.Loan;
import com.smartlibrary.circulation.repository.LoanRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiServiceTest {

    @Mock
    private SummaryCacheRepository summaryCacheRepository;
    @Mock
    private BookRepository bookRepository;
    @Mock
    private LoanRepository loanRepository;

    private AiService aiService;

    @BeforeEach
    void setUp() {
        aiService = new AiService(summaryCacheRepository, bookRepository, loanRepository);
    }

    @Test
    void getRecommendations_guest_returnsFallbackPopularBooks() {
        Category tech = Category.builder().id(1L).name("CNTT").build();
        Book b1 = Book.builder().id(1L).title("Clean Code").author("R. Martin").category(tech).totalCopies(3).availableCopies(2).active(true).build();
        Book b2 = Book.builder().id(2L).title("DDIA").author("M. Kleppmann").category(tech).totalCopies(2).availableCopies(0).active(true).build();

        when(bookRepository.findByActiveTrue()).thenReturn(List.of(b1, b2));

        List<BookRecommendationDto> recs = aiService.getRecommendations(null, 4);

        assertEquals(2, recs.size());
        assertEquals(1L, recs.get(0).getId());
        assertFalse(recs.get(0).isPersonalized());
    }

    @Test
    void getRecommendations_withHistory_prioritizesMatchingCategoryAndExcludesBorrowed() {
        Category tech = Category.builder().id(1L).name("CNTT").build();
        Category novel = Category.builder().id(2L).name("Văn học").build();

        Book borrowed = Book.builder().id(1L).title("Clean Code").author("R. Martin").category(tech).totalCopies(3).availableCopies(2).active(true).build();
        Book sameCat = Book.builder().id(2L).title("Clean Architecture").author("R. Martin").category(tech).totalCopies(3).availableCopies(2).active(true).build();
        Book other = Book.builder().id(3L).title("Dế Mèn").author("Tô Hoài").category(novel).totalCopies(3).availableCopies(2).active(true).build();

        Loan pastLoan = Loan.builder().id(99L).book(borrowed).status("RETURNED").build();

        when(bookRepository.findByActiveTrue()).thenReturn(List.of(borrowed, sameCat, other));
        when(loanRepository.findByUserId(10L)).thenReturn(List.of(pastLoan));

        List<BookRecommendationDto> recs = aiService.getRecommendations(10L, 4);

        assertEquals(2, recs.size());
        assertEquals(2L, recs.get(0).getId());
        assertTrue(recs.get(0).isPersonalized());
        assertEquals("Cùng thể loại bạn đã mượn", recs.get(0).getReason());
    }
}
