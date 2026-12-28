package com.smartlibrary.common.security;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CustomUserPrincipal {
    private final Long id;
    private final String email;
    private final String fullName;
    private final String role;
    private final boolean active;
}
