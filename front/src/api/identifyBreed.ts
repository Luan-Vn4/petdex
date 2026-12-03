import { breedName } from '../domain/breeds'
import type { IdentifyResult } from '../domain/types'
import { apiRequest } from './client'

/** `PredictionResponse` do back (`POST /api/v1/predict`). */
export interface PredictionResponseDto {
  requestId?: string | null
  imageId?: string | null
  model?: string | null
  isPet: boolean
  species: string | null
  lowConfidence: boolean
  predictions: { breedId: number; breed: string | null; confidence: number }[]
}

/** Converte a resposta do back no modelo usado pelo app. */
export function toIdentifyResult(dto: PredictionResponseDto): IdentifyResult {
  const species = dto.species?.toLowerCase()
  const isKnownSpecies = species === 'dog' || species === 'cat'

  if (!dto.isPet || !isKnownSpecies || dto.predictions.length === 0) {
    return { isPet: false }
  }
  return {
    isPet: true,
    species,
    lowConfidence: dto.lowConfidence,
    ...(dto.model && { model: dto.model }),
    predictions: dto.predictions.map(({ breedId, breed, confidence }) => ({
      breedId,
      breed: breed || breedName(breedId),
      confidence,
    })),
  }
}

/** @param model id do modelo ("cnn", "rnn", "mlp"); sem ele o back usa o recomendado. */
export async function identifyBreed(
  photo: File,
  signal?: AbortSignal,
  model?: string,
): Promise<IdentifyResult> {
  const body = new FormData()
  body.append('image', photo)
  if (model) body.append('model', model)

  const dto = await apiRequest<PredictionResponseDto>('/api/v1/predict', {
    method: 'POST',
    body,
    signal,
  })
  return toIdentifyResult(dto)
}
