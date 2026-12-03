import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { errorMessage } from '../api/client'
import { identifyBreed } from '../api/identifyBreed'
import { mockIdentifyBreed } from '../api/mockIdentifyBreed'
import { useDraftStore } from '../stores/draftStore'

/** Com VITE_MOCK_PREDICT=true só a análise da foto é simulada; o resto usa o back. */
const identify = import.meta.env.VITE_MOCK_PREDICT === 'true' ? mockIdentifyBreed : identifyBreed

/** Envia a foto para análise e guarda o resultado no rascunho do pet. */
export function useIdentifyBreed() {
  const setResult = useDraftStore((state) => state.setResult)
  const abortController = useRef<AbortController | null>(null)

  const mutation = useMutation({
    mutationFn: (photo: File) => {
      abortController.current = new AbortController()
      return identify(photo, abortController.current.signal)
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
