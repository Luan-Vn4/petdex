package com.petdex.backend.pet.controller;

import com.petdex.backend.pet.dto.CreatePetRequest;
import com.petdex.backend.pet.dto.PetResponse;
import com.petdex.backend.pet.dto.UpdatePetRequest;
import com.petdex.backend.pet.service.PetService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/pets")
public class PetController {

    private final PetService petService;

    public PetController(PetService petService) {
        this.petService = petService;
    }

    @PostMapping
    public ResponseEntity<PetResponse> create(@AuthenticationPrincipal UUID userId,
            @Valid @RequestBody CreatePetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(petService.create(userId, request));
    }

    @GetMapping
    public List<PetResponse> findAll(@AuthenticationPrincipal UUID userId) {
        return petService.findAll(userId);
    }

    @GetMapping("/{id}")
    public PetResponse findById(@AuthenticationPrincipal UUID userId, @PathVariable UUID id) {
        return petService.findById(userId, id);
    }

    @PatchMapping("/{id}")
    public PetResponse update(@AuthenticationPrincipal UUID userId, @PathVariable UUID id,
            @Valid @RequestBody UpdatePetRequest request) {
        return petService.update(userId, id, request);
    }

    /** Foto do pet (multipart, campo "image", JPG/PNG/WebP até 5 MB). */
    @PostMapping(value = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PetResponse uploadPhoto(@AuthenticationPrincipal UUID userId, @PathVariable UUID id,
            @RequestPart("image") MultipartFile image) {
        return petService.updatePhoto(userId, id, image);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal UUID userId, @PathVariable UUID id) {
        petService.delete(userId, id);
        return ResponseEntity.noContent().build();
    }
}
