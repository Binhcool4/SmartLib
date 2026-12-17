package com.smartlibrary.identity.controller;

import com.smartlibrary.common.response.ApiResponse;
import com.smartlibrary.identity.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @GetMapping("/health")
    public ApiResponse<String> health() {
        return ApiResponse.ok("Identity module ready");
    }
}
