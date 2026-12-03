import { apiRequest } from './client'

/** `ModelResponse` do back: modelo de reconhecimento e métricas do treinamento (0 a 1). */
export interface ModelDto {
  id: string
  name: string
  top1Accuracy: number
  top3Accuracy: number
  speciesAccuracy: number
  recommended: boolean
}

export const listModels = (signal?: AbortSignal) =>
  apiRequest<ModelDto[]>('/api/v1/models', { signal })

/** Recomendado primeiro; depois do que mais acerta para o que menos acerta. */
export const sortModels = (models: ModelDto[]) =>
  [...models].sort(
    (a, b) => Number(b.recommended) - Number(a.recommended) || b.top1Accuracy - a.top1Accuracy,
  )
