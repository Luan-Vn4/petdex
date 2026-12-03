package com.petdex.backend.prediction.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.Map;

/** Conteúdo de models/model_config.json, gerado junto com os modelos treinados. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record ModelConfig(
        @JsonProperty("recommended_model") String recommendedModel,
        @JsonProperty("input_contract") InputContract inputContract,
        Map<String, ModelEntry> models) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record InputContract(int height, int width, Normalization normalization) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Normalization(List<Float> mean, List<Float> std) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ModelEntry(
            String file,
            @JsonProperty("top1_acc") double top1Accuracy,
            @JsonProperty("top3_acc") double top3Accuracy,
            @JsonProperty("species_acc") double speciesAccuracy) {
    }
}
