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

**Importante:** defina `JWT_SECRET` em produção (pelo menos 32 bytes, Base64 ou texto puro). Não há segredo padrão no código: sem a variável, a API gera um segredo aleatório a cada inicialização, o que só serve para desenvolvimento (as sessões caem quando a API reinicia).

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
| GET | `/api/v1/models` | Não |
| POST | `/api/v1/predict` | Não |
| POST | `/api/v1/pets` | Bearer JWT |
| GET | `/api/v1/pets` | Bearer JWT |
| GET | `/api/v1/pets/{id}` | Bearer JWT |
| PATCH | `/api/v1/pets/{id}` | Bearer JWT |
| DELETE | `/api/v1/pets/{id}` | Bearer JWT |
| POST | `/api/v1/pets/{id}/photo` | Bearer JWT |
| GET | `/api/v1/photos/{arquivo}` | Não |
| GET | `/api/v1/catalog/vaccines?species=DOG` | Bearer JWT |

## Reconhecimento de raças

Há três modelos treinados com os mesmos dados, todos listados em `models/model_config.json`
(caminho configurável por `MODEL_CONFIG_PATH`):

| id | Arquitetura | Top-1 | Top-3 | Espécie |
|---|---|---|---|---|
| `cnn` (recomendado) | Rede convolucional | 45% | 72% | 88% |
| `rnn` | Rede recorrente | 28% | 52% | 79% |
| `mlp` | Perceptron multicamadas | 12% | 30% | 63% |

- `GET /api/v1/models` lista os modelos carregados com essas métricas e qual é o recomendado;
- `POST /api/v1/predict` (multipart, campo `image`, JPG/PNG/WebP até 5 MB) aceita o campo opcional
  `model` (`cnn`, `rnn` ou `mlp`); sem ele usa o recomendado. Modelo desconhecido → `400 invalid_model`.
  A resposta traz o `model` usado;
- todos os modelos e o `labels.json` são carregados uma única vez, na subida (`BreedClassifier`);
- a imagem é redimensionada e normalizada conforme o `input_contract` do config (RGB 128x128,
  média/desvio do ImageNet, NCHW);
- a saída (logits) passa por Softmax e as 3 raças mais prováveis são devolvidas;
- `species` é a espécie que soma mais probabilidade; `lowConfidence` indica que a 1ª raça ficou
  abaixo de `CONFIDENCE_THRESHOLD`.

Se nenhum modelo puder ser carregado, a API sobe mesmo assim e o endpoint responde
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
2. A foto do pet é enviada depois de criar o pet, em `POST /api/v1/pets/{id}/photo` (multipart, campo `image`, JPG/PNG/WebP até 5 MB). Ela é gravada em `UPLOAD_DIRECTORY` com nome aleatório e servida em `GET /api/v1/photos/{arquivo}`, que é público porque um `<img>` não envia o token (o nome é um UUID, impossível de adivinhar). Trocar a foto ou apagar o pet remove o arquivo antigo. No Docker a pasta fica no volume `uploads`.
3. `breedId` neste scaffold representa o índice da classe do modelo. Precisamos confirmar o catálogo e os nomes definitivos ao receber `labels.json`.
4. `spring.jpa.hibernate.ddl-auto=update` é adequado apenas ao desenvolvimento inicial. Antes de produção, migraremos o esquema para Flyway ou Liquibase.
5. O catálogo de vacinas é populado na primeira execução (`VaccineCatalogSeeder`, só quando a tabela está vazia) com as mesmas vacinas exibidas no front. Os dados ainda precisam de revisão veterinária.
