import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface PreferencesState {
  largeText: boolean
  toggleLargeText: () => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      largeText: false,
      toggleLargeText: () => set((state) => ({ largeText: !state.largeText })),
    }),
    { name: 'petdex-preferences' },
  ),
)
