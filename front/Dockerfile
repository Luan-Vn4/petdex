# --- Build: gera os arquivos estáticos (dist/) ---
# Imagem com glibc: algumas ferramentas do build (TypeScript nativo, oxlint) são binários.
FROM node:22-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Em produção as chamadas vão para /api no mesmo endereço (o nginx encaminha ao back)
# e o reconhecimento é sempre o real.
ENV VITE_API_URL="" \
    VITE_MOCK_PREDICT=false
RUN npm run build

# --- Execução: nginx servindo o app e encaminhando /api para o back ---
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
