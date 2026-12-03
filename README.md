# petdex

Classificação de raças de cães e gatos a partir de fotos, com três modelos de ML
(MLP, CNN e RNN), e cartão de identidade do pet.

## Estrutura

- `backend/`: API Spring Boot 4.2 em Java 21 (Maven), PostgreSQL, JWT e inferência
  ONNX dos modelos em `backend/models/`. Detalhes em [backend/README.md](backend/README.md).
- `front/`: app React 19 + Vite + TypeScript, com layout de celular. Detalhes em
  [front/README.md](front/README.md).
- `docker-compose.yml`: sobe banco, API e app juntos (produção).

## Desenvolvimento

```sh
# Banco (porta 5432; use POSTGRES_PORT=5433 se já houver um Postgres local)
cd backend && docker compose up -d

# API em http://localhost:8080
mvn spring-boot:run

# App em http://localhost:5173 (encaminha /api para a API)
cd ../front && npm install && npm run dev
```

## Produção (Docker)

```sh
cp .env.example .env   # preencha POSTGRES_PASSWORD e JWT_SECRET
docker compose up -d --build
```

O app fica em `http://localhost` (ou na porta `FRONT_PORT`). Só o container do front
é exposto: o nginx dele serve o app e encaminha `/api` para a API pela rede interna.
O banco guarda os dados no volume `petdex_postgres_data`.

| Serviço | Imagem | Porta |
| --- | --- | --- |
| `front` | nginx com o build do Vite | `FRONT_PORT` (80) |
| `backend` | JRE 21 + jar + modelos ONNX | interna, 8080 |
| `postgres` | postgres:17 | interna, 5432 |

## Convenções

- `.editorconfig`: UTF-8, LF, 4 espaços em Java e 2 no front
- Checkstyle no back (roda no `mvn package`); oxlint e TypeScript no front
