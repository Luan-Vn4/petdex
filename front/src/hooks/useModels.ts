import { useQuery } from '@tanstack/react-query'
import { listModels, sortModels } from '../api/models'
import { usePreferencesStore } from '../stores/preferencesStore'

/** Lido na hora (e não no import) para os testes poderem trocar com vi.stubEnv. */
export const isPredictMocked = () => import.meta.env.VITE_MOCK_PREDICT === 'true'

/**
 * Modelos de IA do servidor e o escolhido pelo usuário (ou o recomendado).
 * Na simulação não há modelos: a lista fica vazia e o seletor não aparece.
 */
export function useModels() {
  const preferredId = usePreferencesStore((state) => state.modelId)
  const { data, isPending, isError } = useQuery({
    queryKey: ['models'],
    queryFn: ({ signal }) => listModels(signal),
    staleTime: Infinity,
    enabled: !isPredictMocked(),
  })

  const models = sortModels(data ?? [])
  const selected =
    models.find((model) => model.id === preferredId) ??
    models.find((model) => model.recommended) ??
    models[0]

  return { models, selected, isLoading: isPending && !isPredictMocked(), isError }
}
