import { useLocation, useNavigate } from 'react-router-dom'

/** Volta uma tela. Se o app foi aberto direto nesta tela, vai para `fallback`. */
export function useGoBack(fallback = '/inicio') {
  const navigate = useNavigate()
  const { key } = useLocation()

  return () => (key === 'default' ? navigate(fallback, { replace: true }) : navigate(-1))
}
