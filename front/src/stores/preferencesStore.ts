import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface PreferencesState {
  largeText: boolean
  toggleLargeText: () => void
  /** Modelo de IA escolhido para analisar as fotos. Nulo = o recomendado pelo servidor. */
  modelId: string | null
  setModelId: (modelId: string) => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      largeText: false,
      toggleLargeText: () => set((state) => ({ largeText: !state.largeText })),
      modelId: null,
      setModelId: (modelId) => set({ modelId }),
    }),
    { name: 'petdex-preferences' },
  ),
)
