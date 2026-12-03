import { breedName } from '../domain/breeds'
import { LOW_CONFIDENCE_THRESHOLD } from '../domain/constants'
import type { IdentifyResult } from '../domain/types'
import { toIdentifyResult, type PredictionResponseDto } from './identifyBreed'

export type MockScenario = 'dog' | 'cat' | 'low' | 'nopet' | 'error'

export const MOCK_SCENARIO_LABEL: Record<MockScenario, string> = {
  dog: 'Cachorro, alta confiança',
  cat: 'Gato, alta confiança',
  low: 'Confiança baixa',
  nopet: 'Sem pet na foto',
  error: 'Erro do servidor',
}

/** Ids e nomes iguais aos de backend/models/labels.json. */
function response(species: 'DOG' | 'CAT', top3: [number, number][]): PredictionResponseDto {
  return {
    requestId: null,
    imageId: null,
    isPet: true,
    species,
    lowConfidence: top3[0][1] < LOW_CONFIDENCE_THRESHOLD,
    predictions: top3.map(([breedId, confidence]) => ({
      breedId,
      breed: breedName(breedId),
      confidence,
    })),
  }
}

const RESPONSES: Record<Exclude<MockScenario, 'error'>, PredictionResponseDto> = {
  dog: response('DOG', [[4, 0.87], [3, 0.08], [12, 0.02]]),
  cat: response('CAT', [[32, 0.74], [6, 0.15], [26, 0.05]]),
  low: response('DOG', [[16, 0.38], [36, 0.31], [24, 0.17]]),
  nopet: {
    requestId: null,
    imageId: null,
    isPet: false,
    species: null,
    lowConfidence: false,
    predictions: [],
  },
}

const MOCK_DELAY_MS = 1500

let currentScenario: MockScenario = 'dog'

export function setMockScenario(scenario: MockScenario) {
  currentScenario = scenario
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('Requisição cancelada', 'AbortError'))
      },
      { once: true },
    )
  })
}

/**
 * Substitui `identifyBreed` enquanto o back não tem o modelo ligado
 * (`/api/v1/predict` responde 503). Contas e pets continuam indo ao back.
 */
export async function mockIdentifyBreed(_photo: File, signal?: AbortSignal): Promise<IdentifyResult> {
  await wait(MOCK_DELAY_MS, signal)

  if (currentScenario === 'error') {
    throw new Error('Falha simulada do servidor.')
  }
  return toIdentifyResult(RESPONSES[currentScenario])
}
