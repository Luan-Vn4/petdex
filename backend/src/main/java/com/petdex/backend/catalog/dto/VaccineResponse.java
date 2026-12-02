package com.petdex.backend.catalog.dto;

import com.petdex.backend.pet.entity.Species;
import java.util.UUID;

public record VaccineResponse(UUID id, String name, Species species) {
}
