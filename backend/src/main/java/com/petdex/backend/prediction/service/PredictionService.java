package com.petdex.backend.prediction.service;

import ai.onnxruntime.OrtException;
import com.petdex.backend.exception.ApiException;
import com.petdex.backend.prediction.dto.ModelResponse;
import com.petdex.backend.prediction.dto.PredictionResponse;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.IntStream;
import javax.imageio.ImageIO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class PredictionService {

    private static final Logger LOGGER = LoggerFactory.getLogger(PredictionService.class);
    private static final int TOP_K = 3;

    private final BreedClassifier classifier;
    private final double confidenceThreshold;

    public PredictionService(BreedClassifier classifier,
            @Value("${app.prediction.confidence-threshold}") double confidenceThreshold) {
        this.classifier = classifier;
        this.confidenceThreshold = confidenceThreshold;
    }

    public List<ModelResponse> models() {
        return classifier.models();
    }

    /** @param modelId id do modelo ("cnn", "mlp", "rnn"); nulo ou vazio usa o recomendado. */
    public PredictionResponse predict(MultipartFile image, String modelId) {
        validateImage(image);
        if (!classifier.isAvailable()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "model_unavailable",
                    "O serviço de reconhecimento ainda não está configurado.");
        }
        ModelResponse model = resolveModel(modelId);

        float[] probabilities;
        try {
            probabilities = classifier.classify(model.id(), readImage(image));
        } catch (OrtException exception) {
            LOGGER.error("Falha ao executar o modelo de reconhecimento.", exception);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "prediction_failed",
                    "Não foi possível analisar a imagem. Tente novamente.");
        }
        return toResponse(model, probabilities);
    }

    private ModelResponse resolveModel(String modelId) {
        if (modelId == null || modelId.isBlank()) {
            return classifier.findModel(classifier.defaultModelId()).orElseThrow();
        }
        return classifier.findModel(modelId.trim()).orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST,
                "invalid_model", "Modelo desconhecido: " + modelId + ". Consulte GET /api/v1/models."));
    }

    private PredictionResponse toResponse(ModelResponse model, float[] probabilities) {
        List<PredictionResponse.PredictionItem> top = IntStream.range(0, probabilities.length).boxed()
                .sorted(Comparator.comparingDouble((Integer index) -> probabilities[index]).reversed())
                .limit(TOP_K)
                .map(index -> new PredictionResponse.PredictionItem(index, breedOf(index), probabilities[index]))
                .toList();

        // A espécie é a que soma mais probabilidade entre todas as raças dela.
        double dogScore = 0;
        double catScore = 0;
        for (int index = 0; index < probabilities.length; index++) {
            BreedClassifier.Label label = classifier.labels().get(index);
            if (label != null && "CAT".equals(label.species())) {
                catScore += probabilities[index];
            } else {
                dogScore += probabilities[index];
            }
        }
        String species = "DOG";
        if (catScore > dogScore) {
            species = "CAT";
        }

        // O modelo não tem classe "não é pet": toda imagem válida é tratada como pet.
        boolean lowConfidence = top.get(0).confidence() < confidenceThreshold;
        return new PredictionResponse(UUID.randomUUID(), null, model.id(), true, species, lowConfidence, top);
    }

    private String breedOf(int index) {
        BreedClassifier.Label label = classifier.labels().get(index);
        if (label == null) {
            return "Classe " + index;
        }
        return label.breed();
    }

    private BufferedImage readImage(MultipartFile image) {
        try (InputStream input = image.getInputStream()) {
            BufferedImage decoded = ImageIO.read(input);
            if (decoded == null) {
                throw invalidImage();
            }
            return decoded;
        } catch (IOException exception) {
            throw invalidImage();
        }
    }

    private static ApiException invalidImage() {
        return new ApiException(HttpStatus.BAD_REQUEST, "invalid_image",
                "Não foi possível ler a imagem. Envie um arquivo JPG, PNG ou WebP válido.");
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
