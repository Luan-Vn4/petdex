package com.petdex.backend.common;

import com.petdex.backend.exception.ApiException;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.Map;
import javax.imageio.ImageIO;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;

/** Regras comuns para imagens enviadas pelo app (reconhecimento e foto do pet). */
public final class ImageUploads {

    public static final long MAX_BYTES = 5L * 1024 * 1024;

    /** Tipos aceitos e a extensão usada ao gravar o arquivo. */
    public static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp");

    private ImageUploads() {
    }

    /** Confere presença, tamanho e tipo. Devolve o tipo normalizado (ex.: "image/jpeg"). */
    public static String validate(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "invalid_image", "Envie uma imagem.");
        }
        if (image.getSize() > MAX_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "file_too_large",
                    "A imagem deve possuir no máximo 5 MB.");
        }
        String contentType = image.getContentType();
        if (contentType != null) {
            contentType = contentType.toLowerCase(Locale.ROOT);
        }
        if (contentType == null || !EXTENSIONS.containsKey(contentType)) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "unsupported_media_type",
                    "Formato não suportado. Envie JPG, PNG ou WebP.");
        }
        return contentType;
    }

    /** Decodifica a imagem; recusa arquivos que dizem ser imagem mas não são. */
    public static BufferedImage read(MultipartFile image) {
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
}
