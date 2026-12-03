import { Navigate, useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { PetIdCard } from '../components/PetIdCard'
import { Screen } from '../components/Screen'
import { useGoBack } from '../hooks/useGoBack'
import { usePets } from '../hooks/usePets'
import { useAuthStore } from '../stores/authStore'

/** Cartão de um pet já salvo. */
export function PetPage() {
  const { petId } = useParams()
  const goBack = useGoBack('/perfil')
  const user = useAuthStore((state) => state.user)
  const { data: pets, isPending, isError, error } = usePets()
  const pet = pets?.find((saved) => saved.id === petId)

  if (!user || (pets && !pet)) {
    return <Navigate to="/inicio" replace />
  }
  return (
    <Screen title="Cartão do pet" onBack={goBack}>
      {isPending && <div className="spinner" role="status" aria-label="Carregando o cartão" />}
      {isError && (
        <div className="note note--error" role="alert">
          {errorMessage(error)}
        </div>
      )}
      {pet && <PetIdCard pet={pet} />}
    </Screen>
  )
}
