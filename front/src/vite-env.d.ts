/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Base das chamadas à API. Vazia (padrão) = mesma origem; em `npm run dev`
   * o Vite encaminha `/api` para VITE_API_PROXY_TARGET.
   */
  readonly VITE_API_URL?: string
  /** Para onde o servidor de desenvolvimento do Vite encaminha `/api`. */
  readonly VITE_API_PROXY_TARGET?: string
  /** "true" simula só a análise da foto (o back ainda responde 503 em /predict). */
  readonly VITE_MOCK_PREDICT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
