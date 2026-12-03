export type AuthMode = 'criar' | 'entrar'

/** Estado enviado junto da navegação para a tela de conta. */
export interface AuthLocationState {
  mode: AuthMode
  /** Salvar o cartão em andamento assim que o login terminar. */
  saveDraftPet: boolean
}

export const authState = (mode: AuthMode, saveDraftPet = false): AuthLocationState => ({
  mode,
  saveDraftPet,
})

export function parseAuthState(state: unknown): AuthLocationState {
  const { mode, saveDraftPet } = (state ?? {}) as Partial<AuthLocationState>
  return authState(mode ?? 'criar', saveDraftPet ?? false)
}
