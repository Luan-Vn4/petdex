import type { CardField, Species } from './types'

export const SPECIES_LABEL: Record<Species, string> = {
  dog: 'Cachorro',
  cat: 'Gato',
}

/** Usadas quando o catálogo do servidor não está disponível (visitante ou catálogo vazio). */
export const FALLBACK_VACCINES: Record<Species, string[]> = {
  dog: ['V10 (múltipla)', 'Antirrábica', 'Gripe canina', 'Giárdia', 'Leishmaniose'],
  cat: ['V4 ou V5 (múltipla felina)', 'Antirrábica', 'FeLV (leucemia felina)'],
}

/** Ordem em que os campos aparecem na tela "Mostrar no cartão". */
export const CARD_FIELDS: CardField[] = ['name', 'age', 'breed', 'vaccines', 'owners']

export const CARD_FIELD_LABEL: Record<CardField, string> = {
  name: 'Nome',
  age: 'Idade',
  breed: 'Raça reconhecida',
  vaccines: 'Vacinas',
  owners: 'Donos',
}

export const MAX_OWNERS = 3
export const MAX_PET_NAME_LENGTH = 30
export const MAX_PET_AGE = 40

/** Limites do servidor (CreatePetRequest / RegisterRequest). */
export const MAX_OWNER_NAME_LENGTH = 100
export const MAX_USER_NAME_LENGTH = 100
export const MAX_PASSWORD_LENGTH = 72

/** Abaixo disso a raça sugerida é apresentada como incerta (usado pela API simulada). */
export const LOW_CONFIDENCE_THRESHOLD = 0.5

export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
