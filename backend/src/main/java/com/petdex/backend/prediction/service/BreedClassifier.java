package com.petdex.backend.prediction.service;

import ai.onnxruntime.OnnxTensor;
import ai.onnxruntime.OrtEnvironment;
import ai.onnxruntime.OrtException;
import ai.onnxruntime.OrtSession;
import com.petdex.backend.prediction.dto.ModelResponse;
import com.petdex.backend.prediction.model.ModelConfig;
import jakarta.annotation.PreDestroy;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.nio.FloatBuffer;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

/**
 * Carrega, uma única vez, todos os modelos ONNX listados em model_config.json e o labels.json,
 * e classifica imagens com o modelo escolhido. Entrada conforme o "input_contract" do config
 * (NCHW, RGB, tamanho e normalização); saída: logits das raças, convertidos em probabilidades.
 */
@Component
public class BreedClassifier {

    private static final Logger LOGGER = LoggerFactory.getLogger(BreedClassifier.class);

    /** Entrada do labels.json: índice da classe -> raça e espécie. */
    public record Label(String breed, String species) {
    }

    private record LoadedModel(ModelResponse info, OrtSession session, String inputName) {
    }

    private final OrtEnvironment environment;
    private final Map<String, LoadedModel> models;
    private final Map<Integer, Label> labels;
    private final String defaultModelId;
    private final int width;
    private final int height;
    private final float[] mean;
    private final float[] std;

    public BreedClassifier(ObjectMapper objectMapper,
            @Value("${app.prediction.config-path}") String configPath,
            @Value("${app.prediction.labels-path}") String labelsPath) {
        Map<String, LoadedModel> loaded = new LinkedHashMap<>();
        Map<Integer, Label> loadedLabels = Map.of();
        String recommendedId = null;
        int loadedWidth = 0;
        int loadedHeight = 0;
        float[] loadedMean = new float[3];
        float[] loadedStd = {1, 1, 1};
        OrtEnvironment env = null;

        try {
            Path config = Path.of(configPath);
            ModelConfig modelConfig = objectMapper.readValue(requireFile(config).toFile(), ModelConfig.class);
            loadedLabels = readLabels(objectMapper, requireFile(Path.of(labelsPath)));
            loadedWidth = modelConfig.inputContract().width();
            loadedHeight = modelConfig.inputContract().height();
            loadedMean = toArray(modelConfig.inputContract().normalization().mean());
            loadedStd = toArray(modelConfig.inputContract().normalization().std());
            env = OrtEnvironment.getEnvironment();

            Path directory = config.toAbsolutePath().getParent();
            for (Map.Entry<String, ModelConfig.ModelEntry> entry : modelConfig.models().entrySet()) {
                ModelConfig.ModelEntry model = entry.getValue();
                String id = entry.getKey().toLowerCase(Locale.ROOT);
                boolean recommended = model.file().equals(modelConfig.recommendedModel());
                try {
                    OrtSession session = env.createSession(directory.resolve(model.file()).toString(),
                            new OrtSession.SessionOptions());
                    ModelResponse info = new ModelResponse(id, entry.getKey(), model.top1Accuracy(),
                            model.top3Accuracy(), model.speciesAccuracy(), recommended);
                    loaded.put(id, new LoadedModel(info, session, session.getInputNames().iterator().next()));
                    if (recommended) {
                        recommendedId = id;
                    }
                    LOGGER.info("Modelo {} carregado ({})", entry.getKey(), model.file());
                } catch (OrtException exception) {
                    LOGGER.error("Não foi possível carregar o modelo {} ({}).", entry.getKey(), model.file(),
                            exception);
                }
            }
        } catch (RuntimeException exception) {
            // Sem modelos a API continua subindo; /predict responde 503 model_unavailable.
            LOGGER.error("Não foi possível carregar os modelos de reconhecimento ({}).", configPath, exception);
        }

        if (recommendedId == null && !loaded.isEmpty()) {
            recommendedId = loaded.keySet().iterator().next();
        }
        this.environment = env;
        this.models = Collections.unmodifiableMap(loaded);
        this.labels = loadedLabels;
        this.defaultModelId = recommendedId;
        this.width = loadedWidth;
        this.height = loadedHeight;
        this.mean = loadedMean;
        this.std = loadedStd;
    }

    private static Path requireFile(Path path) {
        if (!Files.exists(path)) {
            throw new IllegalStateException("Arquivo não encontrado: " + path.toAbsolutePath());
        }
        return path;
    }

    private static float[] toArray(List<Float> values) {
        float[] array = new float[values.size()];
        for (int i = 0; i < array.length; i++) {
            array[i] = values.get(i);
        }
        return array;
    }

    private static Map<Integer, Label> readLabels(ObjectMapper objectMapper, Path path) {
        Map<String, Label> raw = objectMapper.readValue(path.toFile(), new TypeReference<Map<String, Label>>() { });
        Map<Integer, Label> byIndex = new HashMap<>();
        raw.forEach((index, label) -> byIndex.put(Integer.valueOf(index), label));
        return Collections.unmodifiableMap(byIndex);
    }

    public boolean isAvailable() {
        return !models.isEmpty();
    }

    /** Modelos carregados, na ordem do model_config.json. */
    public List<ModelResponse> models() {
        return models.values().stream().map(LoadedModel::info).toList();
    }

    public String defaultModelId() {
        return defaultModelId;
    }

    /** Procura pelo id ("cnn") sem diferenciar maiúsculas; vazio quando o modelo não existe. */
    public Optional<ModelResponse> findModel(String id) {
        return Optional.ofNullable(models.get(id.toLowerCase(Locale.ROOT))).map(LoadedModel::info);
    }

    public Map<Integer, Label> labels() {
        return labels;
    }

    /** Devolve as probabilidades (softmax) de cada classe, na ordem dos índices do modelo. */
    public float[] classify(String modelId, BufferedImage image) throws OrtException {
        LoadedModel model = models.get(modelId.toLowerCase(Locale.ROOT));
        float[] pixels = toTensorData(image);
        long[] shape = {1, 3, height, width};
        try (OnnxTensor input = OnnxTensor.createTensor(environment, FloatBuffer.wrap(pixels), shape);
                OrtSession.Result result = model.session().run(Map.of(model.inputName(), input))) {
            float[][] logits = (float[][]) result.get(0).getValue();
            return softmax(logits[0]);
        }
    }

    /** Redimensiona e normaliza em layout NCHW (todos os R, depois G, depois B). */
    private float[] toTensorData(BufferedImage source) {
        BufferedImage resized = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = resized.createGraphics();
        graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        graphics.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        graphics.drawImage(source, 0, 0, width, height, null);
        graphics.dispose();

        int plane = width * height;
        float[] data = new float[3 * plane];
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                int rgb = resized.getRGB(x, y);
                int offset = y * width + x;
                data[offset] = normalize((rgb >> 16) & 0xFF, 0);
                data[plane + offset] = normalize((rgb >> 8) & 0xFF, 1);
                data[2 * plane + offset] = normalize(rgb & 0xFF, 2);
            }
        }
        return data;
    }

    private float normalize(int value, int channel) {
        return (value / 255f - mean[channel]) / std[channel];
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
        for (LoadedModel model : models.values()) {
            model.session().close();
        }
    }
}
