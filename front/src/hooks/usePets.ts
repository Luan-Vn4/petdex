import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, isUnauthorized } from '../api/client'
import { createPet, listPets, toPet, toPetRequest, updatePet } from '../api/pets'
import { resolveVaccineIds } from '../api/vaccines'
import type { Pet } from '../domain/types'
import { rememberPhoto } from '../lib/photoCache'
import { endSession } from '../queryClient'
import { useAuthStore } from '../stores/authStore'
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

      const dto = card.cardCode
        ? await updatePet(token, card.id, body)
        : await createPet(token, body)
      rememberPhoto(dto.id, card.photoUrl)
      return { pet: toPet(dto), missingVaccines: vaccines.missing }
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
