package com.petdex.backend.prediction.dto;

/** Modelo disponível para reconhecimento, com as métricas medidas no treinamento (0 a 1). */
public record ModelResponse(
        String id,
        String name,
        double top1Accuracy,
        double top3Accuracy,
        double speciesAccuracy,
        boolean recommended) {
}
