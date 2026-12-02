package com.petdex.backend.catalog.controller;

import com.petdex.backend.catalog.dto.VaccineResponse;
import com.petdex.backend.catalog.service.VaccineService;
import com.petdex.backend.pet.entity.Species;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Validated
@RequestMapping("/api/v1/catalog")
public class VaccineController {

    private final VaccineService vaccineService;

    public VaccineController(VaccineService vaccineService) {
        this.vaccineService = vaccineService;
    }

    @GetMapping("/vaccines")
    public List<VaccineResponse> vaccines(@RequestParam @NotNull Species species) {
        return vaccineService.findBySpecies(species);
    }
}
