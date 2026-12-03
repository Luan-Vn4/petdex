package com.petdex.backend.catalog.config;

import com.petdex.backend.pet.entity.Species;
import com.petdex.backend.pet.entity.Vaccine;
import com.petdex.backend.pet.repository.VaccineRepository;
import java.util.List;
import java.util.Map;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Popula o catálogo de vacinas quando a tabela está vazia.
 * Os nomes são os mesmos exibidos no formulário do front-end.
 */
@Component
public class VaccineCatalogSeeder implements ApplicationRunner {

    private static final Map<Species, List<String>> DEFAULT_VACCINES = Map.of(
            Species.DOG, List.of("V10 (múltipla)", "Antirrábica", "Gripe canina", "Giárdia", "Leishmaniose"),
            Species.CAT, List.of("V4 ou V5 (múltipla felina)", "Antirrábica", "FeLV (leucemia felina)"));

    private final VaccineRepository vaccineRepository;

    public VaccineCatalogSeeder(VaccineRepository vaccineRepository) {
        this.vaccineRepository = vaccineRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (vaccineRepository.count() > 0) {
            return;
        }
        DEFAULT_VACCINES.forEach((species, names) ->
                names.forEach(name -> vaccineRepository.save(new Vaccine(name, species))));
    }
}
