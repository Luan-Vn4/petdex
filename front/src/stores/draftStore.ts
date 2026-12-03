import { create } from 'zustand'
import type { IdentifyResult, Pet, Photo } from '../domain/types'

interface DraftState {
  photo: Photo | null
  result: IdentifyResult | null
  /** Cartão gerado, ainda não necessariamente salvo. */
  card: Pet | null
  /** O cartão atual é exatamente o que está salvo no servidor. */
  saved: boolean
  /** Salvar o cartão assim que houver sessão (pedido feito antes do login). */
  pendingSave: boolean
  /** Trocar a foto invalida o resultado e o cartão anteriores. */
  setPhoto: (photo: Photo) => void
  setResult: (result: IdentifyResult | null) => void
  setCard: (card: Pet) => void
  markSaved: (card: Pet) => void
  setPendingSave: (pending: boolean) => void
  reset: () => void
}

const empty = { photo: null, result: null, card: null, saved: false, pendingSave: false }

/** Dados do pet que está sendo identificado, do envio da foto até o cartão. */
export const useDraftStore = create<DraftState>()((set) => ({
  ...empty,
  setPhoto: (photo) => set({ ...empty, photo }),
  setResult: (result) => set({ result, card: null, saved: false }),
  setCard: (card) => set({ card, saved: false }),
  markSaved: (card) => set({ card, saved: true }),
  setPendingSave: (pendingSave) => set({ pendingSave }),
  reset: () => set(empty),
}))
