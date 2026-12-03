# Petdex

Front-end do Petdex: envie a foto de um cachorro ou gato, veja a raça provável e gere o cartão de identidade do pet.

## Como rodar

O front conversa com o back-end Spring da branch `feature/add-backend` (`http://localhost:8080`).

```bash
# 1. Back-end (na pasta backend/ da branch feature/add-backend)
docker compose up -d          # PostgreSQL
mvn spring-boot:run           # API em http://localhost:8080

# 2. Front-end
npm install
npm run dev        # http://localhost:5173
npm test           # testes unitários e de fluxo (Vitest, com back simulado em memória)
npm run typecheck  # TypeScript
npm run lint       # oxlint
npm run build      # gera dist/
```

Em `npm run dev` o Vite encaminha tudo que começa com `/api` para `VITE_API_PROXY_TARGET`
(padrão `http://localhost:8080`), então não é preciso mexer no CORS do back.

### Variáveis (`.env.development`, ou `.env.local` para sobrescrever)

| Variável | Para quê |
| --- | --- |
| `VITE_API_PROXY_TARGET` | Endereço do back usado pelo proxy do Vite. |
| `VITE_API_URL` | Base das chamadas no navegador. Vazia = mesma origem (proxy). Se apontar direto para o back, adicione a origem do front em `CORS_ALLOWED_ORIGINS` no back. |
| `VITE_MOCK_PREDICT` | `true` simula **só** a análise da foto. Contas, pets e vacinas sempre vão ao back. |

Por padrão o reconhecimento é real: o back roda o modelo `petdex_cnn.onnx`. Com
`VITE_MOCK_PREDICT=true` a análise passa a ser simulada (aparece uma barra no topo para escolher o
resultado), o que serve para mexer no front sem o back rodando.

O modelo conhece só as 37 raças de `src/domain/breeds.ts` (25 de cachorro, 12 de gato) e acerta a
raça de primeira em cerca de 45% das fotos (72% entre as 3 sugestões). Raças fora da lista, como
Golden Retriever, sempre caem na mais parecida; por isso o formulário deixa trocar a raça.

**Escolha do modelo.** O back tem três modelos treinados (CNN, RNN e MLP). O seletor "Modelo de
IA" aparece na tela da foto e na de resultado, com a taxa de acerto de cada um; trocar o modelo no
resultado analisa a mesma foto de novo, para comparar o top-3. A escolha fica salva no navegador
(`preferencesStore`). Sem escolha, vale o recomendado pelo servidor (CNN).

### Rotas do back usadas

| Tela | Rota |
| --- | --- |
| Lista de modelos de IA | `GET /api/v1/models` |
| Identificar raça | `POST /api/v1/predict` (multipart, campos `image` e `model`) |
| Criar conta / Entrar | `POST /api/v1/auth/register`, `POST /api/v1/auth/login` |
| Sessão ao abrir o app | `GET /api/v1/auth/me` |
| Sair | `POST /api/v1/auth/logout` |
| Vacinas do formulário | `GET /api/v1/catalog/vaccines?species=DOG\|CAT` |
| Meus pets | `GET /api/v1/pets` |
| Salvar / atualizar cartão | `POST /api/v1/pets`, `PATCH /api/v1/pets/{id}` |

Tradução de formatos fica em `src/api/` (`toPet`, `toPetRequest`, `toIdentifyResult`).
As raças (`breedId`) vêm de `src/domain/breeds.ts`, cópia de `backend/models/labels.json`.

### Limitações atuais do back (contornadas no front)

- **Foto**: o back não guarda imagens (`photoUrl` vem nulo). O front mantém a foto do pet salvo só na aba aberta; depois aparece o mascote.
- **Vacinas**: o catálogo do back ainda está vazio. Sem catálogo, o formulário usa a lista local e, ao salvar, avisa quais vacinas não existem no servidor e ficaram de fora.
- **Idade** é obrigatória no back, então passou a ser obrigatória no formulário.

## Bibliotecas

| Biblioteca | Para quê |
| --- | --- |
| React 19 + Vite + TypeScript | base do app |
| React Router | navegação entre telas |
| TanStack Query | chamada da API (carregando, erro, nova tentativa) |
| Zustand | estado compartilhado (sessão, pets, rascunho do cartão) |
| React Hook Form | formulários e validação |
| lucide-react | ícones |
| Fontsource | fontes hospedadas no próprio app |
| Vitest + Testing Library | testes |

## Estrutura

```
src/
  domain/      tipos e constantes do negócio (vacinas, limites, rótulos)
  lib/         funções puras: montar o pet, validar foto, formatar
  api/         chamada ao back e versão simulada
  stores/      estado global (Zustand), um arquivo por assunto
  hooks/       useIdentifyBreed, useGoBack
  components/  peças de interface reutilizáveis
  pages/       uma página por rota (identify/ e pet-form/ guardam as partes de cada uma)
  styles/      CSS global por responsabilidade
```

Dependências apontam em um só sentido: `pages → components/hooks → stores/api/lib → domain`.

## Decisões

- **Uma regra de estado por assunto.** `authStore` (sessão/JWT), `draftStore` (foto, resultado e cartão em andamento) e `preferencesStore` (texto maior, único dado salvo no navegador).
- **Fluxo guiado pelas rotas.** `/identificar`, `/dados` e `/cartao` redirecionam quando falta o passo anterior, então recarregar a página não deixa o app quebrado.
- **Sessão no navegador, pets no servidor.** O JWT fica em `localStorage` (`authStore`) e é conferido com `/auth/me` ao abrir o app; token recusado (401) encerra a sessão. Pets são lidos e salvos via TanStack Query (`hooks/usePets.ts`).
- **Acessibilidade herdada do protótipo**: foco no título a cada tela, botão A+, erros anunciados, `<dialog>` nativo para o aviso de conta.
- **Salvar antes de ter conta**: o pedido fica em `draftStore.pendingSave` e o cartão é salvo sozinho ao voltar logado.
