package com.petdex.backend.pet.dto;

import com.petdex.backend.pet.entity.AgeUnit;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record UpdatePetRequest(
        @Size(max = 60) String name,
        @PositiveOrZero Integer ageValue,
        AgeUnit ageUnit,
        Integer breedId,
        @Size(max = 3) List<@Size(max = 100) String> owners,
        List<UUID> vaccineIds,
        List<@Size(max = 40) String> cardFields) {
}
