package com.smartlibrary.ai.controller;

import com.smartlibrary.ai.dto.BookRecommendationDto;
import com.smartlibrary.ai.service.AiService;
import com.smartlibrary.common.response.ApiResponse;
import com.smartlibrary.common.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {
    private final AiService aiService;

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("AI module ready");
    }

    @GetMapping("/recommendations")
    public ApiResponse<List<BookRecommendationDto>> recommendations(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "4") int limit
    ) {
        Long userId = principal != null ? principal.getId() : null;
        return ApiResponse.ok(aiService.getRecommendations(userId, limit));
    }
}
