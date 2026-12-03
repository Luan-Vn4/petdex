export type Species = 'dog' | 'cat'

export interface BreedPrediction {
  /** Índice da raça no catálogo (`BREEDS`). */
  breedId: number
  breed: string
  /** Valor entre 0 e 1. */
  confidence: number
}

/** Resultado da análise da foto. Quando `isPet` é true, há ao menos uma predição. */
export type IdentifyResult =
  | { isPet: false }
  | {
      isPet: true
      species: Species
      /** Nenhuma raça passou do limiar de confiança do servidor. */
      lowConfidence: boolean
      /** Id do modelo que fez a análise (ex.: "cnn"). Ausente na simulação. */
      model?: string
      predictions: BreedPrediction[]
    }

export type AgeUnit = 'anos' | 'meses'

/** Informações que o tutor pode mostrar ou esconder no cartão. */
export type CardField = 'name' | 'age' | 'breed' | 'vaccines' | 'owners'

export interface Pet {
  /** Id local enquanto é rascunho; id do servidor depois de salvo. */
  id: string
  species: Species
  /** Pode ser vazio: o servidor ainda não guarda fotos. */
  photoUrl: string
  name: string
  ageValue: number
  ageUnit: AgeUnit
  breedId: number
  breed: string
  owners: string[]
  /** Nomes das vacinas. */
  vaccines: string[]
  shownFields: CardField[]
  /** Data ISO de emissão do cartão. */
  issuedAt: string
  /** Código gerado pelo servidor. Só existe em pets já salvos. */
  cardCode?: string
}

export interface User {
  id: string
  name: string
  email: string
}

export interface Photo {
  file: File
  /** Data URL usada para exibir a foto e guardá-la no cartão. */
  url: string
}
