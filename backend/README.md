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

## Estado do reconhecimento

O endpoint `/api/v1/predict` já valida o tipo e o tamanho do arquivo, mas retorna `503 model_unavailable` até a integração do ONNX Runtime e dos artefatos do treinamento. Isso é intencional: não há inferência simulada.

Quando o bundle chegar, serão implementados:
- carregamento do modelo ONNX uma única vez;
- leitura de `labels.json` e `model_config.json`;
- pré-processamento RGB 128x128 com normalização ImageNet;
- inferência, Softmax e classificação Top-3;
- definição de `species` e `lowConfidence`.

**Limitação do classificador atual:** as 37 classes de raça não incluem uma classe “não é pet”. Para rejeitar fotos sem cães/gatos de forma confiável, será necessário um detector ou classificador adicional. Um limiar de confiança sozinho não resolve esse caso.

## Observações importantes para a próxima etapa

1. O `POST /api/v1/auth/logout` é apenas um endpoint de encerramento no cliente. Como o JWT é stateless, o token emitido continua válido até expirar. Para invalidação imediata, será necessário implementar revogação ou refresh tokens.
2. O cadastro de pet já persiste dados, proprietários, vacinas e campos do cartão. A associação com a foto (`imageId`) será conectada quando implementarmos o armazenamento de imagens e o fluxo de predição.
3. `breedId` neste scaffold representa o índice da classe do modelo. Precisamos confirmar o catálogo e os nomes definitivos ao receber `labels.json`.
4. `spring.jpa.hibernate.ddl-auto=update` é adequado apenas ao desenvolvimento inicial. Antes de produção, migraremos o esquema para Flyway ou Liquibase.
5. O catálogo de vacinas é populado na primeira execução (`VaccineCatalogSeeder`, só quando a tabela está vazia) com as mesmas vacinas exibidas no front. Os dados ainda precisam de revisão veterinária.
