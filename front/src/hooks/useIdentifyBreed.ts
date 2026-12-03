import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { errorMessage } from '../api/client'
import { identifyBreed } from '../api/identifyBreed'
import { mockIdentifyBreed } from '../api/mockIdentifyBreed'
import { useDraftStore } from '../stores/draftStore'
import { isPredictMocked } from './useModels'

interface IdentifyInput {
  photo: File
  /** Id do modelo de IA; sem ele o back usa o recomendado. */
  model?: string
}

/** Envia a foto para análise e guarda o resultado no rascunho do pet. */
export function useIdentifyBreed() {
  const setResult = useDraftStore((state) => state.setResult)
  const abortController = useRef<AbortController | null>(null)

  const mutation = useMutation({
    mutationFn: ({ photo, model }: IdentifyInput) => {
      abortController.current = new AbortController()
      const { signal } = abortController.current
      // Com VITE_MOCK_PREDICT=true só a análise da foto é simulada; o resto usa o back.
      return isPredictMocked() ? mockIdentifyBreed(photo, signal) : identifyBreed(photo, signal, model)
    },
    onSuccess: setResult,
  })

  useEffect(() => () => abortController.current?.abort(), [])

  const cancel = () => {
    abortController.current?.abort()
    mutation.reset()
  }

  return {
    identify: mutation.mutate,
    isPending: mutation.isPending,
    isError: mutation.isError,
    errorMessage: mutation.isError ? errorMessage(mutation.error) : null,
    reset: mutation.reset,
    cancel,
  }
}
