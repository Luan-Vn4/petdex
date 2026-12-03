import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getMe, logout } from '../api/auth'
import { endSession } from '../queryClient'
import { useAuthStore } from '../stores/authStore'

/** Ao abrir o app com sessão guardada, confirma o token e atualiza os dados do usuário. */
export function useRestoreSession() {
  const token = useAuthStore((state) => state.token)
  const setUser = useAuthStore((state) => state.setUser)

  const { data } = useQuery({
    queryKey: ['me', token],
    queryFn: ({ signal }) => getMe(token!, signal),
    enabled: Boolean(token),
    staleTime: Infinity,
  })

  useEffect(() => {
    if (data) setUser(data)
  }, [data, setUser])
}

export function useLogout() {
  const queryClient = useQueryClient()
  const token = useAuthStore((state) => state.token)

  return () => {
    // Só avisa o servidor; a sessão acaba de fato ao apagar o token local.
    if (token) logout(token).catch(() => {})
    endSession(queryClient)
  }
}
