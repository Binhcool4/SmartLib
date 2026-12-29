package com.smartlibrary.identity.service;

import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.identity.dto.CreateStaffRequest;
import com.smartlibrary.identity.dto.UserProfileDto;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    private PasswordEncoder passwordEncoder;
    private UserService userService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        userService = new UserService(userRepository, passwordEncoder);
    }

    @Test
    void createLibrarian_success_assignsLibrarianRole() {
        CreateStaffRequest req = new CreateStaffRequest();
        req.setEmail("  ThuThu01@SmartLib.VN  ");
        req.setFullName("  Nguyễn Thị Lan  ");
        req.setPassword("Librarian@123");

        when(userRepository.existsByEmailIgnoreCase("thuthu01@smartlib.vn")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(25L);
            return u;
        });

        UserProfileDto result = userService.createLibrarian(req);

        assertEquals(25L, result.getId());
        assertEquals("thuthu01@smartlib.vn", result.getEmail());
        assertEquals("Nguyễn Thị Lan", result.getFullName());
        assertEquals("LIBRARIAN", result.getRole());
        assertTrue(result.isActive());
    }

    @Test
    void createLibrarian_duplicateEmail_throwsConflict() {
        CreateStaffRequest req = new CreateStaffRequest();
        req.setEmail("librarian@smartlib.local");
        req.setFullName("Thủ thư");
        req.setPassword("Librarian@123");

        when(userRepository.existsByEmailIgnoreCase("librarian@smartlib.local")).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> userService.createLibrarian(req));
        assertEquals("EMAIL_ALREADY_EXISTS", ex.getErrorCode());
    }
}
