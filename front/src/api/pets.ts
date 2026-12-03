import { CARD_FIELDS } from '../domain/constants'
import type { AgeUnit, CardField, Pet } from '../domain/types'
import { breedName } from '../domain/breeds'
import { apiRequest, apiUrl } from './client'

type AgeUnitDto = 'MONTHS' | 'YEARS'

/** `PetResponse` do back. */
export interface PetDto {
  id: string
  name: string
  ageValue: number
  ageUnit: AgeUnitDto
  species: 'DOG' | 'CAT'
  breedId: number
  cardCode: string
  photoUrl: string | null
  owners: string[]
  vaccines: { id: string; name: string }[]
  cardFields: string[]
  createdAt: string
}

/** Corpo de `CreatePetRequest` (e, sem `species`, de `UpdatePetRequest`). */
export interface PetRequestDto {
  name: string
  ageValue: number
  ageUnit: AgeUnitDto
  species: 'DOG' | 'CAT'
  breedId: number
  owners: string[]
  vaccineIds: string[]
  cardFields: string[]
}

const AGE_UNIT_TO_DTO: Record<AgeUnit, AgeUnitDto> = { anos: 'YEARS', meses: 'MONTHS' }
const AGE_UNIT_FROM_DTO: Record<AgeUnitDto, AgeUnit> = { YEARS: 'anos', MONTHS: 'meses' }

const isCardField = (field: string): field is CardField =>
  (CARD_FIELDS as string[]).includes(field)

export function toPet(dto: PetDto): Pet {
  return {
    id: dto.id,
    species: dto.species === 'CAT' ? 'cat' : 'dog',
    // Caminho relativo do back (/api/v1/photos/...); vazio = sem foto (o cartão mostra o mascote).
    photoUrl: dto.photoUrl ? apiUrl(dto.photoUrl) : '',
    name: dto.name,
    ageValue: dto.ageValue,
    ageUnit: AGE_UNIT_FROM_DTO[dto.ageUnit] ?? 'anos',
    breedId: dto.breedId,
    breed: breedName(dto.breedId),
    owners: dto.owners,
    vaccines: dto.vaccines.map((vaccine) => vaccine.name),
    shownFields: CARD_FIELDS.filter((field) => dto.cardFields.some((saved) => saved === field)),
    issuedAt: dto.createdAt,
    cardCode: dto.cardCode,
  }
}

export function toPetRequest(pet: Pet, vaccineIds: string[]): PetRequestDto {
  return {
    name: pet.name,
    ageValue: pet.ageValue,
    ageUnit: AGE_UNIT_TO_DTO[pet.ageUnit],
    species: pet.species === 'cat' ? 'CAT' : 'DOG',
    breedId: pet.breedId,
    owners: pet.owners,
    vaccineIds,
    cardFields: pet.shownFields.filter(isCardField),
  }
}

export const listPets = (token: string, signal?: AbortSignal) =>
  apiRequest<PetDto[]>('/api/v1/pets', { token, signal })

export const createPet = (token: string, body: PetRequestDto) =>
  apiRequest<PetDto>('/api/v1/pets', { method: 'POST', token, body })

export function updatePet(token: string, id: string, body: PetRequestDto) {
  // A espécie não muda depois de criado; o PATCH não a aceita.
  const { species: _species, ...changes } = body
  return apiRequest<PetDto>(`/api/v1/pets/${id}`, { method: 'PATCH', token, body: changes })
}

/** Envia a foto do pet (JPG, PNG ou WebP, até 5 MB). Devolve o pet com a nova `photoUrl`. */
export function uploadPetPhoto(token: string, id: string, photo: Blob) {
  const body = new FormData()
  body.append('image', photo, 'foto')
  return apiRequest<PetDto>(`/api/v1/pets/${id}/photo`, { method: 'POST', token, body })
}

export const deletePet = (token: string, id: string) =>
  apiRequest<void>(`/api/v1/pets/${id}`, { method: 'DELETE', token })
