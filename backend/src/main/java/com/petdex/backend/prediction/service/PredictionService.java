package com.petdex.backend.prediction.service;

import com.petdex.backend.exception.ApiException;
import com.petdex.backend.prediction.dto.PredictionResponse;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PredictionService {

    public PredictionResponse predict(MultipartFile image) {
        validateImage(image);

        // A inferência real será conectada quando petdex_models_bundle.zip for disponibilizado.
        throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "model_unavailable",
                "O serviço de reconhecimento ainda não está configurado.");
    }

    private void validateImage(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "invalid_image", "Envie uma imagem para análise.");
        }
        if (image.getSize() > 5L * 1024 * 1024) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "file_too_large",
                    "A imagem deve possuir no máximo 5 MB.");
        }
        String contentType = image.getContentType();
        if (contentType == null || !(contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png")
                || contentType.equalsIgnoreCase("image/webp"))) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "unsupported_media_type",
                    "Formato não suportado. Envie JPG, PNG ou WebP.");
        }
    }
}
