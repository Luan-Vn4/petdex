package com.petdex.backend.pet.repository;

import com.petdex.backend.pet.entity.Pet;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetRepository extends JpaRepository<Pet, UUID> {
    List<Pet> findAllByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<Pet> findByIdAndUserId(UUID id, UUID userId);
}
