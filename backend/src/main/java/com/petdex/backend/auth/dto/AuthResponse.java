package com.petdex.backend.auth.dto;

import java.util.UUID;

public record AuthResponse(String accessToken, String tokenType, long expiresIn, UserResponse user) {
    public record UserResponse(UUID id, String name, String email) {
    }
}
