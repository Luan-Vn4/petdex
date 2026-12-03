import { queryOptions, useQuery } from '@tanstack/react-query'
import { listVaccines } from '../api/vaccines'
import { FALLBACK_VACCINES } from '../domain/constants'
import type { Species } from '../domain/types'
import { useAuthStore } from '../stores/authStore'

export const vaccinesQuery = (token: string, species: Species) =>
  queryOptions({
    queryKey: ['vaccines', species, token],
    queryFn: ({ signal }) => listVaccines(token, species, signal),
    staleTime: 10 * 60 * 1000,
  })

/**
 * Nomes de vacinas para o formulário. Com sessão, vêm do catálogo do servidor
 * (rota protegida). Sem sessão, ou com catálogo vazio, usa a lista local.
 */
export function useVaccineNames(species: Species): string[] {
  const token = useAuthStore((state) => state.token)
  const { data } = useQuery({ ...vaccinesQuery(token ?? '', species), enabled: Boolean(token) })

  return data && data.length > 0 ? data.map((vaccine) => vaccine.name) : FALLBACK_VACCINES[species]
}
