import { QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError, isUnauthorized } from './api/client'
import { forgetPhotos } from './lib/photoCache'
import { useAuthStore } from './stores/authStore'

/** Token recusado pelo servidor (expirou, usuário apagado...): encerra a sessão local. */
export function endSession(queryClient: QueryClient) {
  useAuthStore.getState().clearSession()
  queryClient.removeQueries({ queryKey: ['pets'] })
  queryClient.removeQueries({ queryKey: ['vaccines'] })
  forgetPhotos()
}

export function createQueryClient() {
  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (isUnauthorized(error)) endSession(queryClient)
      },
    }),
    defaultOptions: {
      queries: {
        // 4xx não melhora tentando de novo.
        retry: (failureCount, error) =>
          failureCount < 2 && !(error instanceof ApiError && error.status >= 400),
      },
    },
  })
  return queryClient
}
