package com.smartlibrary.identity.service;

import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.common.security.JwtTokenProvider;
import com.smartlibrary.identity.dto.AuthResponse;
import com.smartlibrary.identity.dto.LoginRequest;
import com.smartlibrary.identity.dto.RegisterRequest;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw BusinessException.conflict("EMAIL_ALREADY_EXISTS", "Email này đã được đăng ký tài khoản");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .fullName(request.getFullName().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role("READER")
                .active(true)
                .build();
        user = userRepository.save(user);

        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .build();
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.getEmail());
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> BusinessException.unauthorized(
                        "AUTH_INVALID_CREDENTIALS",
                        "Email hoặc mật khẩu không chính xác"
                ));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw BusinessException.unauthorized(
                    "AUTH_INVALID_CREDENTIALS",
                    "Email hoặc mật khẩu không chính xác"
            );
        }

        if (!user.isActive()) {
            throw BusinessException.forbidden(
                    "ACCOUNT_INACTIVE",
                    "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ thủ thư"
            );
        }

        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .build();
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
