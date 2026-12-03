package com.petdex.backend.catalog.service;

import com.petdex.backend.catalog.dto.VaccineResponse;
import com.petdex.backend.pet.entity.Species;
import com.petdex.backend.pet.repository.VaccineRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VaccineService {

    private final VaccineRepository vaccineRepository;

    public VaccineService(VaccineRepository vaccineRepository) {
        this.vaccineRepository = vaccineRepository;
    }

    @Transactional(readOnly = true)
    public List<VaccineResponse> findBySpecies(Species species) {
        return vaccineRepository.findAllBySpeciesOrderByNameAsc(species).stream()
                .map(vaccine -> new VaccineResponse(vaccine.getId(), vaccine.getName(), vaccine.getSpecies()))
                .toList();
    }
}
