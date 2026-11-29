# petdex

Cat and dog breed classification from photos using ML models
(MLP, CNN and RNN).

## Structure

- `backend/` — Spring Boot 4.2.0 API on Java 21, built with Maven
- `frontend/` — Next.js 16.4.6 app in TypeScript, managed by bun
  and formatted with Biome

## Backend

Requires JDK 21.

```sh
cd backend
./mvnw spring-boot:run
```

`./mvnw verify` runs the tests and Checkstyle (80-column limit).

## Frontend

```sh
cd frontend
bun install
bun run dev
```

Gates: `bun run lint` (Biome lint and format) and `bun run build`.
TypeScript is strict, and `any`/`Object` are banned by the linter.

## Conventions

- 80-column line limit in both projects (`.editorconfig`,
  Checkstyle, Biome)
- 4-space indentation in Java, 2-space in the frontend
