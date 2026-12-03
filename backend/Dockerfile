# --- Build: compila o jar (roda o checkstyle, como no build local) ---
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /build

# Dependências primeiro, para o cache do Docker reaproveitar quando só o código muda.
COPY pom.xml .
COPY config config
RUN mvn -q -B dependency:go-offline

COPY src src
RUN mvn -q -B -DskipTests package

# --- Execução: só o JRE, o jar e os modelos ---
# Imagem com glibc (Ubuntu): o ONNX Runtime não funciona em Alpine (musl).
FROM eclipse-temurin:21-jre
WORKDIR /app

# Pasta das fotos dos pets (volume no compose), gravável pelo usuário da aplicação.
RUN useradd --system --uid 1001 --home /app petdex \
    && mkdir -p /app/uploads \
    && chown petdex /app/uploads

COPY --from=build /build/target/backend-*.jar app.jar
COPY models models

USER petdex
EXPOSE 8080

# Os modelos ficam em /app/models (padrão do application.properties).
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75"
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
