import { describe, expect, it } from 'vitest'
import { toIdentifyResult } from './identifyBreed'

const predictions = [{ breedId: 4, breed: 'Beagle', confidence: 0.87 }]
const base = { requestId: null, imageId: null, lowConfidence: false }

describe('toIdentifyResult', () => {
  it('converte uma resposta com pet reconhecido', () => {
    expect(toIdentifyResult({ ...base, isPet: true, species: 'DOG', predictions })).toEqual({
      isPet: true,
      species: 'dog',
      lowConfidence: false,
      predictions,
    })
  })

  it('usa o catálogo quando o back não manda o nome da raça', () => {
    const result = toIdentifyResult({
      ...base,
      isPet: true,
      species: 'CAT',
      predictions: [{ breedId: 32, breed: null, confidence: 0.6 }],
    })
    expect(result).toMatchObject({ predictions: [{ breedId: 32, breed: 'Siamese' }] })
  })

  it('trata a ausência de pet como "não encontrado"', () => {
    expect(toIdentifyResult({ ...base, isPet: false, species: null, predictions: [] })).toEqual({
      isPet: false,
    })
  })

  it('não aceita pet sem predições ou de espécie desconhecida', () => {
    expect(toIdentifyResult({ ...base, isPet: true, species: 'DOG', predictions: [] })).toEqual({
      isPet: false,
    })
    expect(toIdentifyResult({ ...base, isPet: true, species: 'BIRD', predictions })).toEqual({
      isPet: false,
    })
  })
})
