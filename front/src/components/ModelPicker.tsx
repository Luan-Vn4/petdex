import { useId } from 'react'
import { useModels } from '../hooks/useModels'
import { formatPercent } from '../lib/format'
import { usePreferencesStore } from '../stores/preferencesStore'

/** Nome amigável de cada arquitetura treinada (ids de model_config.json). */
const ARCHITECTURE: Record<string, string> = {
  cnn: 'rede convolucional',
  rnn: 'rede recorrente',
  mlp: 'perceptron multicamadas',
}

interface ModelPickerProps {
  /** Chamado depois de trocar o modelo (ex.: para analisar a foto de novo). */
  onChange?: (modelId: string) => void
}

/**
 * Escolha do modelo de IA que analisa a foto, em botões segmentados (mesmo estilo do
 * "Criar conta | Entrar"). Não usa <select>: a lista nativa abre fora do aparelho no
 * desktop. Some quando o servidor não lista modelos.
 */
export function ModelPicker({ onChange }: ModelPickerProps) {
  const { models, selected } = useModels()
  const setModelId = usePreferencesStore((state) => state.setModelId)
  const labelId = useId()
  const helpId = useId()

  if (!selected) return null

  const choose = (modelId: string) => {
    if (modelId === selected.id) return
    setModelId(modelId)
    onChange?.(modelId)
  }

  const description = [selected.name, ARCHITECTURE[selected.id], selected.recommended && 'recomendado']
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="field">
      <span className="field__label" id={labelId}>
        Modelo de IA <span className="tag">opcional</span>
      </span>
      <div
        className="segmented"
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={helpId}
      >
        {models.map((model) => (
          <button
            key={model.id}
            type="button"
            role="radio"
            aria-checked={model.id === selected.id}
            onClick={() => choose(model.id)}
          >
            {model.name}
          </button>
        ))}
      </div>
      <p className="help" id={helpId}>
        <b>{description}.</b> Acerta a raça de primeira em {formatPercent(selected.top1Accuracy)}{' '}
        das fotos e traz a raça certa entre as 3 sugestões em{' '}
        {formatPercent(selected.top3Accuracy)}.
      </p>
    </div>
  )
}
