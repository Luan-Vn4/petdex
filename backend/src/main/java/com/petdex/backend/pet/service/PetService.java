package com.petdex.backend.pet.service;

import com.petdex.backend.auth.entity.User;
import com.petdex.backend.auth.repository.UserRepository;
import com.petdex.backend.exception.ApiException;
import com.petdex.backend.pet.dto.CreatePetRequest;
import com.petdex.backend.pet.dto.PetResponse;
import com.petdex.backend.pet.dto.UpdatePetRequest;
import com.petdex.backend.pet.entity.Pet;
import com.petdex.backend.pet.entity.Vaccine;
import com.petdex.backend.pet.repository.PetRepository;
import com.petdex.backend.pet.repository.VaccineRepository;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PetService {

    private final PetRepository petRepository;
    private final UserRepository userRepository;
    private final VaccineRepository vaccineRepository;
    private final PhotoStorage photoStorage;

    public PetService(PetRepository petRepository, UserRepository userRepository,
            VaccineRepository vaccineRepository, PhotoStorage photoStorage) {
        this.petRepository = petRepository;
        this.userRepository = userRepository;
        this.vaccineRepository = vaccineRepository;
        this.photoStorage = photoStorage;
    }

    @Transactional
    public PetResponse create(UUID userId, CreatePetRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "user_not_found", "Usuário não encontrado."));
        List<Vaccine> vaccines = resolveVaccines(request.vaccineIds());
        Pet pet = new Pet(user, request.name().trim(), request.ageValue(), request.ageUnit(),
                request.species(), request.breedId(), generateCardCode(), null);
        pet.replaceOwners(orEmpty(request.owners()));
        pet.replaceVaccines(vaccines);
        pet.setCardFields(orEmpty(request.cardFields()));
        return toResponse(petRepository.save(pet));
    }

    @Transactional(readOnly = true)
    public List<PetResponse> findAll(UUID userId) {
        return petRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PetResponse findById(UUID userId, UUID petId) {
        return toResponse(findOwnedPet(userId, petId));
    }

    @Transactional
    public PetResponse update(UUID userId, UUID petId, UpdatePetRequest request) {
        Pet pet = findOwnedPet(userId, petId);
        pet.update(request.name(), request.ageValue(), request.ageUnit(), request.breedId(), request.cardFields());
        if (request.owners() != null) {
            pet.replaceOwners(request.owners());
        }
        if (request.vaccineIds() != null) {
            pet.replaceVaccines(resolveVaccines(request.vaccineIds()));
        }
        return toResponse(petRepository.save(pet));
    }

    /** Grava a foto do pet (substitui e apaga a anterior, se houver). */
    @Transactional
    public PetResponse updatePhoto(UUID userId, UUID petId, MultipartFile image) {
        Pet pet = findOwnedPet(userId, petId);
        String previous = pet.getPhotoUrl();
        pet.setPhotoUrl(photoStorage.store(image));
        PetResponse response = toResponse(petRepository.save(pet));
        photoStorage.delete(previous);
        return response;
    }

    @Transactional
    public void delete(UUID userId, UUID petId) {
        Pet pet = findOwnedPet(userId, petId);
        petRepository.delete(pet);
        photoStorage.delete(pet.getPhotoUrl());
    }

    private Pet findOwnedPet(UUID userId, UUID petId) {
        return petRepository.findByIdAndUserId(petId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "pet_not_found", "Pet não encontrado."));
    }

    private List<Vaccine> resolveVaccines(List<UUID> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        List<Vaccine> vaccines = vaccineRepository.findAllById(ids);
        if (vaccines.size() != ids.stream().distinct().count()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "invalid_vaccine", "Uma ou mais vacinas são inválidas.");
        }
        return vaccines;
    }

    private static <T> List<T> orEmpty(List<T> items) {
        if (items == null) {
            return List.of();
        }
        return items;
    }

    private String generateCardCode() {
        return "PET-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private PetResponse toResponse(Pet pet) {
        return new PetResponse(pet.getId(), pet.getName(), pet.getAgeValue(), pet.getAgeUnit(),
                pet.getSpecies(), pet.getBreedId(), pet.getCardCode(), pet.getPhotoUrl(),
                pet.getOwners().stream().map(owner -> owner.getName()).toList(),
                pet.getVaccines().stream()
                        .map(item -> new PetResponse.VaccineItem(item.getVaccine().getId(),
                                item.getVaccine().getName())).toList(),
                List.copyOf(pet.getCardFields()), pet.getCreatedAt());
    }
}
