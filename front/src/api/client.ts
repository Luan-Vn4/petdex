/**
 * Base das chamadas ao back-end. Vazia por padrão: em desenvolvimento o Vite
 * encaminha `/api` para o Spring (ver vite.config.ts), sem esbarrar no CORS.
 */
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

/** URL completa de um caminho do back (ex.: a foto "/api/v1/photos/x.jpg"). */
export const apiUrl = (path: string) => `${API_URL}${path}`

/** Erro no formato do back (`ApiError`: code + message), ou de rede (status 0). */
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export const isUnauthorized = (error: unknown) =>
  error instanceof ApiError && error.status === 401

const FALLBACK_MESSAGE: Record<number, string> = {
  0: 'Não foi possível falar com o servidor. Confira sua conexão e se a API está rodando.',
  401: 'Sua sessão expirou. Entre de novo.',
  403: 'Você não tem permissão para fazer isso.',
  404: 'Não encontrado.',
  500: 'O servidor teve um problema. Tente de novo.',
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  /** Objeto enviado como JSON, ou FormData enviado como multipart. */
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

async function toApiError(response: Response): Promise<ApiError> {
  let code = 'http_error'
  let message = FALLBACK_MESSAGE[response.status] ?? `Erro do servidor (HTTP ${response.status}).`
  try {
    const data = (await response.json()) as { code?: unknown; message?: unknown }
    if (typeof data.code === 'string') code = data.code
    if (typeof data.message === 'string' && data.message) message = data.message
  } catch {
    // Corpo vazio ou não JSON: fica a mensagem padrão.
  }
  return new ApiError(response.status, code, message)
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal } = options
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let payload: BodyInit | undefined
  if (body instanceof FormData) {
    payload = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body: payload, signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'network_error', FALLBACK_MESSAGE[0])
  }

  if (!response.ok) throw await toApiError(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** Mensagem para mostrar ao usuário a partir de qualquer erro. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return FALLBACK_MESSAGE[500]
}
