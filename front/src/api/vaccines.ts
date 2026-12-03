import type { Species } from '../domain/types'
import { apiRequest } from './client'

/** `VaccineResponse` do back. */
export interface VaccineDto {
  id: string
  name: string
  species: 'DOG' | 'CAT'
}

export const listVaccines = (token: string, species: Species, signal?: AbortSignal) =>
  apiRequest<VaccineDto[]>(`/api/v1/catalog/vaccines?species=${species.toUpperCase()}`, {
    token,
    signal,
  })

const normalize = (name: string) => name.trim().toLocaleLowerCase('pt-BR')

/** Troca os nomes marcados no formulário pelos ids do catálogo do servidor. */
export function resolveVaccineIds(names: string[], catalog: VaccineDto[]) {
  const byName = new Map(catalog.map((vaccine) => [normalize(vaccine.name), vaccine.id]))
  const ids: string[] = []
  const missing: string[] = []
  for (const name of names) {
    const id = byName.get(normalize(name))
    if (id) ids.push(id)
    else missing.push(name)
  }
  return { ids, missing }
}
