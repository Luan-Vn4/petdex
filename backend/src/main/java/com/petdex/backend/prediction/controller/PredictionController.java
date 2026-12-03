package com.petdex.backend.prediction.controller;

import com.petdex.backend.prediction.dto.ModelResponse;
import com.petdex.backend.prediction.dto.PredictionResponse;
import com.petdex.backend.prediction.service.PredictionService;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1")
public class PredictionController {

    private final PredictionService predictionService;

    public PredictionController(PredictionService predictionService) {
        this.predictionService = predictionService;
    }

    /** Modelos de reconhecimento disponíveis, com as métricas do treinamento. */
    @GetMapping("/models")
    public List<ModelResponse> models() {
        return predictionService.models();
    }

    /** @param model id do modelo (campo do formulário ou query string); vazio usa o recomendado. */
    @PostMapping(value = "/predict", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PredictionResponse predict(@RequestPart("image") MultipartFile image,
            @RequestParam(value = "model", required = false) String model) {
        return predictionService.predict(image, model);
    }
}
