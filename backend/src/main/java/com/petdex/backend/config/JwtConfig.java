package com.petdex.backend.config;

import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import javax.crypto.SecretKey;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JwtConfig {

    private static final Logger LOGGER = LoggerFactory.getLogger(JwtConfig.class);
    private static final int MIN_KEY_BYTES = 32;
    private static final int GENERATED_KEY_BYTES = 64;

    /**
     * Não há segredo padrão no código: um valor fixo no repositório permitiria forjar tokens.
     * Sem JWT_SECRET (desenvolvimento), gera um segredo aleatório a cada inicialização;
     * as sessões deixam de valer quando a API reinicia.
     */
    @Bean
    SecretKey jwtSecretKey(@Value("${app.jwt.secret:}") String secret) {
        if (secret == null || secret.isBlank()) {
            LOGGER.warn("JWT_SECRET não definido: usando um segredo aleatório. As sessões expiram ao reiniciar "
                    + "a API. Defina JWT_SECRET em produção.");
            byte[] generated = new byte[GENERATED_KEY_BYTES];
            new SecureRandom().nextBytes(generated);
            return Keys.hmacShaKeyFor(generated);
        }

        byte[] keyBytes;
        try {
            keyBytes = Decoders.BASE64.decode(secret);
        } catch (RuntimeException exception) {
            // Segredo que não é Base64 válido (ex.: contém '-') é usado como texto puro.
            keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        }
        if (keyBytes.length < MIN_KEY_BYTES) {
            throw new IllegalArgumentException("JWT_SECRET precisa ter pelo menos 32 bytes.");
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
