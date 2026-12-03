package com.petdex.backend.auth.dto;

import java.util.UUID;

public record MeResponse(UUID id, String name, String email) {
}
