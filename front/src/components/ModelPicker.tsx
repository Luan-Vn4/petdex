import type { ModelDto } from '../api/models'
import { useModels } from '../hooks/useModels'
import { formatPercent } from '../lib/format'
import { usePreferencesStore } from '../stores/preferencesStore'
import { Field } from './Field'

/** Nome amigável de cada arquitetura treinada (ids de model_config.json). */
const ARCHITECTURE: Record<string, string> = {
  cnn: 'rede convolucional',
  rnn: 'rede recorrente',
  mlp: 'perceptron multicamadas',
}

const optionLabel = (model: ModelDto) =>
  [model.name, ARCHITECTURE[model.id], model.recommended && 'recomendado']
    .filter(Boolean)
    .join(' · ')

interface ModelPickerProps {
  /** Chamado depois de trocar o modelo (ex.: para analisar a foto de novo). */
  onChange?: (modelId: string) => void
}

/** Escolha do modelo de IA que analisa a foto. Some quando o servidor não lista modelos. */
export function ModelPicker({ onChange }: ModelPickerProps) {
  const { models, selected } = useModels()
  const setModelId = usePreferencesStore((state) => state.setModelId)

  if (!selected) return null

  const help =
    `Acerta a raça de primeira em ${formatPercent(selected.top1Accuracy)} das fotos e ` +
    `traz a raça certa entre as 3 sugestões em ${formatPercent(selected.top3Accuracy)}.`

  return (
    <Field label="Modelo de IA" tag="opcional" help={help}>
      {(a11y) => (
        <select
          {...a11y}
          value={selected.id}
          onChange={(event) => {
            setModelId(event.target.value)
            onChange?.(event.target.value)
          }}
        >
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {optionLabel(model)}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
