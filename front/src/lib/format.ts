import type { Pet } from '../domain/types'

export const formatPercent = (value: number) => `${Math.round(value * 100)}%`

export const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('pt-BR').format(new Date(isoDate))

/** Ex.: "2 anos". */
export const formatAge = (pet: Pick<Pet, 'ageValue' | 'ageUnit'>) => `${pet.ageValue} ${pet.ageUnit}`

/** Código exibido no rodapé do cartão: o do servidor, ou um provisório para rascunhos. */
export const formatPetCode = (pet: Pick<Pet, 'id' | 'cardCode'>) =>
  pet.cardCode ?? `PET-${pet.id.slice(0, 4).toUpperCase()}`
