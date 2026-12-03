import type { User } from '../domain/types'
import { apiRequest } from './client'

/** `AuthResponse` do back. */
export interface AuthResponseDto {
  accessToken: string
  tokenType: string
  /** Segundos até o token expirar. */
  expiresIn: number
  user: User
}

export interface Session {
  token: string
  user: User
  /** Momento (ms desde 1970) em que o token expira. */
  expiresAt: number
}

const toSession = (dto: AuthResponseDto): Session => ({
  token: dto.accessToken,
  user: dto.user,
  expiresAt: Date.now() + dto.expiresIn * 1000,
})

export async function register(input: { name: string; email: string; password: string }) {
  return toSession(
    await apiRequest<AuthResponseDto>('/api/v1/auth/register', { method: 'POST', body: input }),
  )
}

export async function login(input: { email: string; password: string }) {
  return toSession(
    await apiRequest<AuthResponseDto>('/api/v1/auth/login', { method: 'POST', body: input }),
  )
}

export const getMe = (token: string, signal?: AbortSignal) =>
  apiRequest<User>('/api/v1/auth/me', { token, signal })

/** O JWT é stateless: isto só avisa o servidor. A sessão some de fato ao apagar o token. */
export const logout = (token: string) =>
  apiRequest<void>('/api/v1/auth/logout', { method: 'POST', token })
