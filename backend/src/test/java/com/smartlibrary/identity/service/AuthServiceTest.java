package com.smartlibrary.identity.service;

import com.smartlibrary.common.config.JwtConfig;
import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.common.security.JwtTokenProvider;
import com.smartlibrary.identity.dto.AuthResponse;
import com.smartlibrary.identity.dto.LoginRequest;
import com.smartlibrary.identity.dto.RegisterRequest;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;
    private JwtTokenProvider jwtTokenProvider;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        JwtConfig jwtConfig = new JwtConfig();
        jwtConfig.setSecret("smart-library-unit-test-secret-key-at-least-256-bits-long");
        jwtConfig.setExpirationMs(86_400_000L);
        jwtTokenProvider = new JwtTokenProvider(jwtConfig);
        authService = new AuthService(userRepository, passwordEncoder, jwtTokenProvider);
    }

    @Test
    void register_success_normalizesEmailAndAssignsReaderRole() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("  Reader01@SmartLib.VN  ");
        req.setFullName("  Trần Văn A  ");
        req.setPassword("Password@123");

        when(userRepository.existsByEmailIgnoreCase("reader01@smartlib.vn")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });

        AuthResponse res = authService.register(req);

        assertEquals(10L, res.getUserId());
        assertEquals("reader01@smartlib.vn", res.getEmail());
        assertEquals("Trần Văn A", res.getFullName());
        assertEquals("READER", res.getRole());
        assertNotNull(res.getToken());
        assertEquals(10L, jwtTokenProvider.getUserId(res.getToken()));
    }

    @Test
    void register_duplicateEmail_throwsConflict() {
        RegisterRequest req = new RegisterRequest();
        req.setEmail("dup@smartlib.vn");
        req.setFullName("Test User");
        req.setPassword("Password@123");

        when(userRepository.existsByEmailIgnoreCase("dup@smartlib.vn")).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> authService.register(req));
        assertEquals("EMAIL_ALREADY_EXISTS", ex.getErrorCode());
    }

    @Test
    void login_inactiveAccount_throwsForbidden() {
        User locked = User.builder()
                .id(5L)
                .email("locked@smartlib.vn")
                .fullName("Locked User")
                .passwordHash(passwordEncoder.encode("Password@123"))
                .role("READER")
                .active(false)
                .build();

        LoginRequest req = new LoginRequest();
        req.setEmail("locked@smartlib.vn");
        req.setPassword("Password@123");

        when(userRepository.findByEmailIgnoreCase("locked@smartlib.vn")).thenReturn(Optional.of(locked));

        BusinessException ex = assertThrows(BusinessException.class, () -> authService.login(req));
        assertEquals("ACCOUNT_INACTIVE", ex.getErrorCode());
    }

    @Test
    void login_wrongPassword_throwsUnauthorized() {
        User user = User.builder()
                .id(6L)
                .email("user@smartlib.vn")
                .fullName("Normal User")
                .passwordHash(passwordEncoder.encode("Correct@123"))
                .role("READER")
                .active(true)
                .build();

        LoginRequest req = new LoginRequest();
        req.setEmail("user@smartlib.vn");
        req.setPassword("Wrong@123");

        when(userRepository.findByEmailIgnoreCase("user@smartlib.vn")).thenReturn(Optional.of(user));

        BusinessException ex = assertThrows(BusinessException.class, () -> authService.login(req));
        assertEquals("AUTH_INVALID_CREDENTIALS", ex.getErrorCode());
    }
}
