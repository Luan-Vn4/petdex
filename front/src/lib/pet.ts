import { breedName } from '../domain/breeds'
import { CARD_FIELDS } from '../domain/constants'
import type { AgeUnit, Pet, Species } from '../domain/types'

/** Valores do formulário "Dados do pet". Donos são objetos por exigência do useFieldArray. */
export interface PetFormValues {
  name: string
  age: string
  ageUnit: AgeUnit
  /** Id da raça, como string por vir de um <select>. */
  breedId: string
  owners: { name: string }[]
  vaccines: string[]
  shownFields: string[]
}

export function emptyPetForm(breedId: number): PetFormValues {
  return {
    name: '',
    age: '',
    ageUnit: 'anos',
    breedId: String(breedId),
    owners: [{ name: '' }],
    vaccines: [],
    shownFields: [...CARD_FIELDS],
  }
}

export function petToFormValues(pet: Pet): PetFormValues {
  return {
    name: pet.name,
    age: String(pet.ageValue),
    ageUnit: pet.ageUnit,
    breedId: String(pet.breedId),
    owners: pet.owners.length > 0 ? pet.owners.map((name) => ({ name })) : [{ name: '' }],
    vaccines: pet.vaccines,
    shownFields: pet.shownFields,
  }
}

interface PetOrigin {
  species: Species
  photoUrl: string
  /** Informe ao regerar o cartão para manter o mesmo pet (e atualizá-lo no servidor). */
  id?: string
  cardCode?: string
  issuedAt?: string
}

export function buildPet(values: PetFormValues, origin: PetOrigin): Pet {
  const breedId = Number(values.breedId)
  return {
    id: origin.id ?? crypto.randomUUID(),
    species: origin.species,
    photoUrl: origin.photoUrl,
    name: values.name.trim(),
    ageValue: Number(values.age),
    ageUnit: values.ageUnit,
    breedId,
    breed: breedName(breedId),
    owners: values.owners.map((owner) => owner.name.trim()).filter(Boolean),
    vaccines: values.vaccines,
    shownFields: CARD_FIELDS.filter((field) => values.shownFields.includes(field)),
    issuedAt: origin.issuedAt ?? new Date().toISOString(),
    ...(origin.cardCode && { cardCode: origin.cardCode }),
  }
}
