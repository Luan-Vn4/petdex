package com.petdex.backend.pet.service;

import com.petdex.backend.common.ImageUploads;
import com.petdex.backend.exception.ApiException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * Guarda as fotos dos pets em disco (UPLOAD_DIRECTORY). Cada arquivo recebe um nome
 * aleatório (UUID + extensão); a URL pública é /api/v1/photos/{nome}.
 */
@Service
public class PhotoStorage {

    public static final String URL_PREFIX = "/api/v1/photos/";

    private static final Logger LOGGER = LoggerFactory.getLogger(PhotoStorage.class);
    /** Só nomes gerados aqui: impede pedir arquivos fora da pasta ("../"). */
    private static final Pattern FILE_NAME = Pattern.compile("[0-9a-f-]{36}\\.(jpg|png|webp)");

    private final Path directory;

    public PhotoStorage(@Value("${app.upload.directory}") String directory) throws IOException {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
        Files.createDirectories(this.directory);
    }

    /** Valida e grava a imagem. Devolve a URL pública da foto. */
    public String store(MultipartFile image) {
        String contentType = ImageUploads.validate(image);
        ImageUploads.read(image);
        String fileName = UUID.randomUUID() + "." + ImageUploads.EXTENSIONS.get(contentType);
        try (InputStream input = image.getInputStream()) {
            Files.copy(input, directory.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException exception) {
            LOGGER.error("Não foi possível gravar a foto {}.", fileName, exception);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "photo_not_saved",
                    "Não foi possível salvar a foto. Tente novamente.");
        }
        return URL_PREFIX + fileName;
    }

    /** Arquivo de uma foto pelo nome, se existir. */
    public Optional<Path> find(String fileName) {
        if (fileName == null || !FILE_NAME.matcher(fileName).matches()) {
            return Optional.empty();
        }
        Path file = directory.resolve(fileName);
        if (Files.isRegularFile(file)) {
            return Optional.of(file);
        }
        return Optional.empty();
    }

    /** Apaga a foto de uma URL gerada por {@link #store}; ignora URLs de outra origem. */
    public void delete(String photoUrl) {
        if (photoUrl == null || !photoUrl.startsWith(URL_PREFIX)) {
            return;
        }
        find(photoUrl.substring(URL_PREFIX.length())).ifPresent(file -> {
            try {
                Files.deleteIfExists(file);
            } catch (IOException exception) {
                LOGGER.warn("Não foi possível apagar a foto antiga {}.", file, exception);
            }
        });
    }
}
