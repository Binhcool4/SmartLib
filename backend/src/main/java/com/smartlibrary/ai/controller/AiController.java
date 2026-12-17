package com.smartlibrary.ai.controller;

import com.smartlibrary.ai.service.AiService;
import com.smartlibrary.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {
    private final AiService aiService;

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("AI module ready");
    }
}
