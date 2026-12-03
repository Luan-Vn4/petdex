import { describe, expect, it } from 'vitest'
import { buildPet, emptyPetForm, petToFormValues } from './pet'

const BEAGLE = 4
const SIAMESE = 32
const origin = { species: 'dog' as const, photoUrl: 'data:image/jpeg;base64,AAAA' }

describe('buildPet', () => {
  it('limpa espaços e descarta donos vazios', () => {
    const values = {
      ...emptyPetForm(BEAGLE),
      name: '  Thor ',
      age: '2',
      owners: [{ name: ' Ana ' }, { name: '   ' }, { name: 'Bia' }],
    }

    const pet = buildPet(values, origin)

    expect(pet.name).toBe('Thor')
    expect(pet.owners).toEqual(['Ana', 'Bia'])
  })

  it('converte a idade e a raça', () => {
    const values = { ...emptyPetForm(SIAMESE), name: 'Mia', age: '3', ageUnit: 'meses' as const }

    expect(buildPet(values, origin)).toMatchObject({
      ageValue: 3,
      ageUnit: 'meses',
      breedId: SIAMESE,
      breed: 'Siamese',
    })
  })

  it('mantém os campos visíveis na ordem do cartão', () => {
    const values = { ...emptyPetForm(SIAMESE), name: 'Mia', age: '1', shownFields: ['owners', 'name'] }

    expect(buildPet(values, origin).shownFields).toEqual(['name', 'owners'])
  })

  it('reaproveita id e código ao regerar o cartão de um pet salvo', () => {
    const values = { ...emptyPetForm(SIAMESE), name: 'Mia', age: '1' }

    expect(buildPet(values, { ...origin, id: 'abc', cardCode: 'PET-1234' })).toMatchObject({
      id: 'abc',
      cardCode: 'PET-1234',
    })
    const draft = buildPet(values, origin)
    expect(draft.id).not.toBe('abc')
    expect(draft).not.toHaveProperty('cardCode')
  })
})

describe('petToFormValues', () => {
  it('devolve ao formulário o que foi usado para gerar o cartão', () => {
    const values = {
      ...emptyPetForm(BEAGLE),
      name: 'Thor',
      age: '2',
      owners: [{ name: 'Ana' }],
      vaccines: ['Antirrábica'],
    }

    expect(petToFormValues(buildPet(values, origin))).toEqual(values)
  })
})
