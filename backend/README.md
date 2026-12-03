# PetDex Backend

Backend inicial do PetDex com Spring Boot, Java 21, PostgreSQL, Spring Security/JWT e módulos de autenticação, pets, catálogo de vacinas e contrato de reconhecimento.

## Requisitos

- Java 21
- Maven 3.9+
- Docker e Docker Compose (ou PostgreSQL instalado)

## Executar PostgreSQL

```bash
docker compose up -d
```

O banco será criado como `petdex`, usuário `postgres`, senha `postgres`.

Se a porta 5432 já estiver em uso (outro PostgreSQL instalado), suba em outra porta e aponte a API para ela:

```bash
POSTGRES_PORT=5433 docker compose up -d
DB_URL=jdbc:postgresql://localhost:5433/petdex mvn spring-boot:run
```

## Configurar ambiente

As configurações padrão permitem executar localmente com o banco do `docker-compose.yml`.
Para personalizar, exporte as variáveis do `.env.example` no ambiente em que a aplicação será iniciada.

**Importante:** altere `JWT_SECRET` antes de qualquer implantação. O segredo precisa ter pelo menos 32 bytes (Base64 ou texto puro).

Não versione o `.env`: ele está no `.gitignore` e pode conter senhas.

O CORS libera por padrão `http://localhost:3000` e `http://localhost:5173` (Vite). Rotas protegidas sem token, ou com token inválido/expirado, respondem `401` no formato `{ code, message, timestamp }`.

## Executar a API

```bash
mvn spring-boot:run
```

A API ficará disponível em `http://localhost:8080`.

## Endpoints iniciais

| Método | Endpoint | Autenticação |
|---|---|---|
| POST | `/api/v1/auth/register` | Não |
| POST | `/api/v1/auth/login` | Não |
| GET | `/api/v1/auth/me` | Bearer JWT |
| POST | `/api/v1/auth/logout` | Bearer JWT |
| POST | `/api/v1/predict` | Não |
| POST | `/api/v1/pets` | Bearer JWT |
| GET | `/api/v1/pets` | Bearer JWT |
| GET | `/api/v1/pets/{id}` | Bearer JWT |
| PATCH | `/api/v1/pets/{id}` | Bearer JWT |
| DELETE | `/api/v1/pets/{id}` | Bearer JWT |
| GET | `/api/v1/catalog/vaccines?species=DOG` | Bearer JWT |

## Reconhecimento de raças

`POST /api/v1/predict` (multipart, campo `image`, JPG/PNG/WebP até 5 MB) roda o modelo ONNX
definido em `MODEL_PATH` (padrão `./models/petdex_cnn.onnx`, o melhor dos três segundo
`model_config.json`):

- o modelo e o `labels.json` são carregados uma única vez, na subida (`BreedClassifier`);
- a imagem é convertida para RGB 128x128 e normalizada com média/desvio do ImageNet (NCHW);
- a saída (logits) passa por Softmax e as 3 raças mais prováveis são devolvidas;
- `species` é a espécie que soma mais probabilidade; `lowConfidence` indica que a 1ª raça ficou
  abaixo de `CONFIDENCE_THRESHOLD`.

Se o modelo não puder ser carregado, a API sobe mesmo assim e o endpoint responde
`503 model_unavailable` (o motivo aparece no log).

**ONNX Runtime fixado em 1.20.0:** versões a partir da 1.22 travam no Windows com o
`msvcp140.dll` 14.36 que vem no JDK 21 (`EXCEPTION_ACCESS_VIOLATION` ao criar o ambiente).

**Limitações do modelo:**
- conhece apenas as 37 raças do `labels.json` (Oxford-IIIT Pets); outras raças caem na mais parecida;
- acurácia de ~45% no top-1 e ~72% no top-3;
- não há classe "não é pet": toda imagem válida recebe uma raça (`isPet` é sempre `true`).
  Para rejeitar fotos sem cães/gatos será necessário um detector adicional.

## Observações importantes para a próxima etapa

1. O `POST /api/v1/auth/logout` é apenas um endpoint de encerramento no cliente. Como o JWT é stateless, o token emitido continua válido até expirar. Para invalidação imediata, será necessário implementar revogação ou refresh tokens.
2. O cadastro de pet já persiste dados, proprietários, vacinas e campos do cartão. A associação com a foto (`imageId`) será conectada quando implementarmos o armazenamento de imagens e o fluxo de predição.
3. `breedId` neste scaffold representa o índice da classe do modelo. Precisamos confirmar o catálogo e os nomes definitivos ao receber `labels.json`.
4. `spring.jpa.hibernate.ddl-auto=update` é adequado apenas ao desenvolvimento inicial. Antes de produção, migraremos o esquema para Flyway ou Liquibase.
5. O catálogo de vacinas é populado na primeira execução (`VaccineCatalogSeeder`, só quando a tabela está vazia) com as mesmas vacinas exibidas no front. Os dados ainda precisam de revisão veterinária.
