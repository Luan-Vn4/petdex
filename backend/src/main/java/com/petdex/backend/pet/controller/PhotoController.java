package com.petdex.backend.pet.controller;

import com.petdex.backend.common.ImageUploads;
import com.petdex.backend.pet.service.PhotoStorage;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Map;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Serve as fotos dos pets. É público porque um &lt;img&gt; não envia o token; o nome do
 * arquivo é um UUID aleatório, impossível de adivinhar, e nunca muda (cache longo).
 */
@RestController
@RequestMapping("/api/v1/photos")
public class PhotoController {

    private final PhotoStorage photoStorage;

    public PhotoController(PhotoStorage photoStorage) {
        this.photoStorage = photoStorage;
    }

    @GetMapping("/{fileName}")
    public ResponseEntity<Resource> photo(@PathVariable String fileName) {
        Path file = photoStorage.find(fileName).orElse(null);
        if (file == null) {
            return ResponseEntity.notFound().build();
        }
        // O nome foi gerado por PhotoStorage, então a extensão diz o tipo.
        String extension = fileName.substring(fileName.lastIndexOf('.') + 1);
        String contentType = ImageUploads.EXTENSIONS.entrySet().stream()
                .filter(entry -> entry.getValue().equals(extension))
                .map(Map.Entry::getKey)
                .findFirst()
                .orElse(MediaType.APPLICATION_OCTET_STREAM_VALUE);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .body(new FileSystemResource(file));
    }
}
