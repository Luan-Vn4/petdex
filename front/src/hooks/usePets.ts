import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, isUnauthorized } from '../api/client'
import {
  createPet,
  deletePet,
  listPets,
  toPet,
  toPetRequest,
  updatePet,
  uploadPetPhoto,
} from '../api/pets'
import { resolveVaccineIds } from '../api/vaccines'
import type { Pet } from '../domain/types'
import { dataUrlToBlob } from '../lib/photo'
import { endSession } from '../queryClient'
import { useAuthStore } from '../stores/authStore'
import { useDraftStore } from '../stores/draftStore'
import { vaccinesQuery } from './useVaccines'

const petsKey = (userId: string | undefined) => ['pets', userId]

/** Pets salvos na conta. Sem sessão, a lista fica vazia e nada é pedido ao servidor. */
export function usePets() {
  const token = useAuthStore((state) => state.token)
  const userId = useAuthStore((state) => state.user?.id)

  return useQuery({
    queryKey: petsKey(userId),
    queryFn: async ({ signal }) => (await listPets(token!, signal)).map(toPet),
    enabled: Boolean(token && userId),
  })
}

export interface SavePetResult {
  pet: Pet
  /** Vacinas marcadas que não existem no catálogo do servidor e ficaram de fora. */
  missingVaccines: string[]
  /** O pet foi salvo, mas a foto não pôde ser enviada (o cartão fica com o mascote). */
  photoFailed: boolean
}

/** Cria o pet no servidor, ou atualiza se o cartão já foi salvo antes (tem `cardCode`). */
export function useSavePet() {
  const queryClient = useQueryClient()
  const token = useAuthStore((state) => state.token)
  const userId = useAuthStore((state) => state.user?.id)

  return useMutation({
    mutationFn: async (card: Pet): Promise<SavePetResult> => {
      if (!token) throw new ApiError(401, 'unauthenticated', 'Entre na sua conta para salvar.')

      const catalog = card.vaccines.length
        ? await queryClient.fetchQuery(vaccinesQuery(token, card.species))
        : []
      const vaccines = resolveVaccineIds(card.vaccines, catalog)
      const body = toPetRequest(card, vaccines.ids)

      let dto = card.cardCode
        ? await updatePet(token, card.id, body)
        : await createPet(token, body)

      // A foto ainda local (data URL) vai para o servidor; uma já salva (URL do back) fica como está.
      let photoFailed = false
      if (card.photoUrl.startsWith('data:')) {
        try {
          dto = await uploadPetPhoto(token, dto.id, dataUrlToBlob(card.photoUrl))
        } catch (error) {
          if (isUnauthorized(error)) throw error
          photoFailed = true
        }
      }
      return { pet: toPet(dto), missingVaccines: vaccines.missing, photoFailed }
    },
    onSuccess: ({ pet }) => {
      queryClient.setQueryData<Pet[]>(petsKey(userId), (pets) =>
        pets ? [pet, ...pets.filter((saved) => saved.id !== pet.id)] : undefined,
      )
      queryClient.invalidateQueries({ queryKey: petsKey(userId) })
    },
    onError: (error) => {
      if (isUnauthorized(error)) endSession(queryClient)
    },
  })
}

/** Apaga o pet no servidor e tira da lista (e do rascunho, se for o mesmo cartão). */
export function useDeletePet() {
  const queryClient = useQueryClient()
  const token = useAuthStore((state) => state.token)
  const userId = useAuthStore((state) => state.user?.id)

  return useMutation({
    mutationFn: async (id: string) => {
      if (!token) throw new ApiError(401, 'unauthenticated', 'Entre na sua conta para excluir.')
      await deletePet(token, id)
      return id
    },
    onSuccess: (id) => {
      queryClient.setQueryData<Pet[]>(petsKey(userId), (pets) => pets?.filter((pet) => pet.id !== id))
      if (useDraftStore.getState().card?.id === id) useDraftStore.getState().reset()
    },
    onError: (error) => {
      if (isUnauthorized(error)) endSession(queryClient)
    },
  })
}
