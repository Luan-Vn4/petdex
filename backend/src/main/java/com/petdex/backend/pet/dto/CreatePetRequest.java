package com.petdex.backend.pet.dto;

import com.petdex.backend.pet.entity.AgeUnit;
import com.petdex.backend.pet.entity.Species;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record CreatePetRequest(
        @NotBlank @Size(max = 60) String name,
        @NotNull @PositiveOrZero Integer ageValue,
        @NotNull AgeUnit ageUnit,
        @NotNull Species species,
        @NotNull Integer breedId,
        @Size(max = 3) List<@NotBlank @Size(max = 100) String> owners,
        List<UUID> vaccineIds,
        List<@NotBlank @Size(max = 40) String> cardFields,
        UUID imageId) {
}
