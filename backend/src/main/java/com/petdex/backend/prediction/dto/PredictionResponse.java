package com.petdex.backend.prediction.dto;

import java.util.List;
import java.util.UUID;

public record PredictionResponse(
        UUID requestId,
        UUID imageId,
        /** Id do modelo usado na análise (ex.: "cnn"). */
        String model,
        boolean isPet,
        String species,
        boolean lowConfidence,
        List<PredictionItem> predictions) {

    public record PredictionItem(Integer breedId, String breed, double confidence) {
    }
}
