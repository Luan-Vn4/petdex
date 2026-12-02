package com.petdex.backend.pet.repository;

import com.petdex.backend.pet.entity.Species;
import com.petdex.backend.pet.entity.Vaccine;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VaccineRepository extends JpaRepository<Vaccine, UUID> {
    List<Vaccine> findAllBySpeciesOrderByNameAsc(Species species);
}
