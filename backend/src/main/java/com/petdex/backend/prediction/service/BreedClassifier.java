package com.petdex.backend.prediction.service;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtException;
import ai.onnxruntime.OrtSession;
import jakarta.annotation.PreDestroy;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.nio.FloatBuffer;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

/**
 * Carrega o modelo ONNX e o labels.json uma única vez e classifica imagens.
 * Contrato de entrada (model_config.json): tensor "input" NCHW, RGB 128x128,
 * normalização ImageNet ((pixel / 255 - mean) / std). Saída: logits das 37 raças.
 */
@Component
public class BreedClassifier {

    private static final Logger LOGGER = LoggerFactory.getLogger(BreedClassifier.class);

    static final int SIZE = 128;
    private static final float[] MEAN = {0.485f, 0.456f, 0.406f};
    private static final float[] STD = {0.229f, 0.224f, 0.225f};

    /** Entrada do labels.json: índice da classe -> raça e espécie. */
    public record Label(String breed, String species) {
    }

    private final OrtEnvironment environment;
    private final OrtSession session;
    private final String inputName;
    private final Map<Integer, Label> labels;

    public BreedClassifier(ObjectMapper objectMapper,
            @Value("${app.prediction.model-path}") String modelPath,
            @Value("${app.prediction.labels-path}") String labelsPath) {
        OrtEnvironment env = null;
        OrtSession loadedSession = null;
        String loadedInput = null;
        Map<Integer, Label> loadedLabels = Map.of();
        try {
            loadedLabels = readLabels(objectMapper, Path.of(labelsPath));
            env = OrtEnvironment.getEnvironment();
            loadedSession = env.createSession(Path.of(modelPath).toString(), new OrtSession.SessionOptions());
            loadedInput = loadedSession.getInputNames().iterator().next();
            LOGGER.info("Modelo carregado: {} ({} classes, entrada '{}')",
                    modelPath, loadedLabels.size(), loadedInput);
        } catch (OrtException | RuntimeException exception) {
            // Sem modelo a API continua subindo; /predict responde 503 model_unavailable.
            LOGGER.error("Não foi possível carregar o modelo de reconhecimento ({}).", modelPath, exception);
            loadedSession = null;
        }
        this.environment = env;
        this.session = loadedSession;
        this.inputName = loadedInput;
        this.labels = loadedLabels;
    }

    private static Map<Integer, Label> readLabels(ObjectMapper objectMapper, Path path) {
        if (!Files.exists(path)) {
            throw new IllegalStateException("labels.json não encontrado em " + path.toAbsolutePath());
        }
        Map<String, Label> raw = objectMapper.readValue(path.toFile(), new TypeReference<Map<String, Label>>() { });
        Map<Integer, Label> byIndex = new HashMap<>();
        raw.forEach((index, label) -> byIndex.put(Integer.valueOf(index), label));
        return Collections.unmodifiableMap(byIndex);
    }

    public boolean isAvailable() {
        return session != null;
    }

    public Map<Integer, Label> labels() {
        return labels;
    }

    /** Devolve as probabilidades (softmax) de cada classe, na ordem dos índices do modelo. */
    public float[] classify(BufferedImage image) throws OrtException {
        float[] pixels = toTensorData(image);
        long[] shape = {1, 3, SIZE, SIZE};
        try (OnnxTensor input = OnnxTensor.createTensor(environment, FloatBuffer.wrap(pixels), shape);
                OrtSession.Result result = session.run(Map.of(inputName, input))) {
            float[][] logits = (float[][]) result.get(0).getValue();
            return softmax(logits[0]);
        }
    }

    /** Redimensiona para 128x128 e normaliza em layout NCHW (todos os R, depois G, depois B). */
    static float[] toTensorData(BufferedImage source) {
        BufferedImage resized = new BufferedImage(SIZE, SIZE, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = resized.createGraphics();
        graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        graphics.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        graphics.drawImage(source, 0, 0, SIZE, SIZE, null);
        graphics.dispose();

        int plane = SIZE * SIZE;
        float[] data = new float[3 * plane];
        for (int y = 0; y < SIZE; y++) {
            for (int x = 0; x < SIZE; x++) {
                int rgb = resized.getRGB(x, y);
                int offset = y * SIZE + x;
                data[offset] = normalize((rgb >> 16) & 0xFF, 0);
                data[plane + offset] = normalize((rgb >> 8) & 0xFF, 1);
                data[2 * plane + offset] = normalize(rgb & 0xFF, 2);
            }
        }
        return data;
    }

    private static float normalize(int value, int channel) {
        return (value / 255f - MEAN[channel]) / STD[channel];
    }

    static float[] softmax(float[] logits) {
        float max = Float.NEGATIVE_INFINITY;
        for (float logit : logits) {
            max = Math.max(max, logit);
        }
        double sum = 0;
        float[] probabilities = new float[logits.length];
        for (int i = 0; i < logits.length; i++) {
            probabilities[i] = (float) Math.exp(logits[i] - max);
            sum += probabilities[i];
        }
        for (int i = 0; i < probabilities.length; i++) {
            probabilities[i] /= (float) sum;
        }
        return probabilities;
    }

    @PreDestroy
    void close() throws OrtException {
        if (session != null) {
            session.close();
        }
    }
}
