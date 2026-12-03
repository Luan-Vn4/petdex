import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Session } from '../api/auth'
import type { User } from '../domain/types'

interface AuthState {
  token: string | null
  user: User | null
  expiresAt: number | null
  setSession: (session: Session) => void
  setUser: (user: User) => void
  clearSession: () => void
}

const signedOut = { token: null, user: null, expiresAt: null }

/** Sessão (JWT do back). Fica no navegador para sobreviver a recarregar a página. */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...signedOut,
      setSession: ({ token, user, expiresAt }) => set({ token, user, expiresAt }),
      setUser: (user) => set({ user }),
      clearSession: () => set(signedOut),
    }),
    {
      name: 'petdex-session',
      partialize: ({ token, user, expiresAt }) => ({ token, user, expiresAt }),
      // Token vencido não serve para nada: descarta ao carregar.
      merge: (persisted, current) => {
        const saved = persisted as Partial<AuthState> | undefined
        const valid = saved?.token && saved.expiresAt && saved.expiresAt > Date.now()
        return valid ? { ...current, ...saved } : current
      },
    },
  ),
)
