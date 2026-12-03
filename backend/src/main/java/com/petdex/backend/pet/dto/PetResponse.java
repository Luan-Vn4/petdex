package com.petdex.backend.pet.dto;

import com.petdex.backend.pet.entity.AgeUnit;
import com.petdex.backend.pet.entity.Species;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PetResponse(
        UUID id,
        String name,
        Integer ageValue,
        AgeUnit ageUnit,
        Species species,
        Integer breedId,
        String cardCode,
        String photoUrl,
        List<String> owners,
        List<VaccineItem> vaccines,
        List<String> cardFields,
        Instant createdAt) {

    public record VaccineItem(UUID id, String name) {
    }
}
