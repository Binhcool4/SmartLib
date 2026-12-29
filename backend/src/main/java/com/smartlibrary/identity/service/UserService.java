package com.smartlibrary.identity.service;

import com.smartlibrary.common.exception.BusinessException;
import com.smartlibrary.common.exception.ResourceNotFoundException;
import com.smartlibrary.identity.dto.CreateStaffRequest;
import com.smartlibrary.identity.dto.UpdateProfileRequest;
import com.smartlibrary.identity.dto.UserProfileDto;
import com.smartlibrary.identity.entity.User;
import com.smartlibrary.identity.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public UserProfileDto getProfile(Long userId) {
        User user = findByIdOrThrow(userId);
        return toDto(user);
    }

    @Transactional
    public UserProfileDto updateProfile(Long userId, UpdateProfileRequest request) {
        User user = findByIdOrThrow(userId);

        if (StringUtils.hasText(request.getFullName())) {
            user.setFullName(request.getFullName().trim());
        }

        if (StringUtils.hasText(request.getNewPassword())) {
            if (!StringUtils.hasText(request.getCurrentPassword())
                    || !passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
                throw BusinessException.badRequest("INVALID_CURRENT_PASSWORD", "Mật khẩu hiện tại không chính xác");
            }
            user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        }

        return toDto(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public Page<UserProfileDto> listUsers(String role, Boolean active, String keyword, Pageable pageable) {
        return userRepository.searchUsers(role, active, keyword == null ? null : keyword.trim(), pageable)
                .map(this::toDto);
    }

    @Transactional
    public UserProfileDto createLibrarian(CreateStaffRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw BusinessException.conflict("EMAIL_ALREADY_EXISTS", "Email này đã được sử dụng");
        }
        User librarian = User.builder()
                .email(normalizedEmail)
                .fullName(request.getFullName().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role("LIBRARIAN")
                .active(true)
                .build();
        return toDto(userRepository.save(librarian));
    }

    @Transactional
    public UserProfileDto updateUserStatus(Long actorUserId, Long targetUserId, boolean active) {
        User target = findByIdOrThrow(targetUserId);

        if (!active && actorUserId.equals(targetUserId)) {
            throw BusinessException.unprocessable("CANNOT_LOCK_SELF", "Bạn không thể tự khóa tài khoản của chính mình");
        }

        if (!active && "ADMIN".equalsIgnoreCase(target.getRole()) && target.isActive()) {
            long activeAdmins = userRepository.countByRoleAndActiveTrue("ADMIN");
            if (activeAdmins <= 1) {
                throw BusinessException.unprocessable(
                        "LAST_ACTIVE_ADMIN",
                        "Không thể khóa tài khoản quản trị viên hoạt động cuối cùng"
                );
            }
        }

        target.setActive(active);
        return toDto(userRepository.save(target));
    }

    public User findByIdOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng với ID: " + id));
    }

    public UserProfileDto toDto(User user) {
        return UserProfileDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
