import { useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { Button, ButtonLink } from '../components/Button'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PetIdCard } from '../components/PetIdCard'
import { Screen } from '../components/Screen'
import { useGoBack } from '../hooks/useGoBack'
import { useDeletePet, usePets } from '../hooks/usePets'
import { useAuthStore } from '../stores/authStore'

/** Estado enviado pela tela de edição ao voltar para cá. */
export interface PetPageState {
  saved?: boolean
  missingVaccines?: string[]
}

/** Cartão de um pet já salvo, com editar e excluir. */
export function PetPage() {
  const { petId } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation()
  const { saved, missingVaccines = [] } = (state ?? {}) as PetPageState
  const goBack = useGoBack('/perfil')
  const user = useAuthStore((store) => store.user)
  const { data: pets, isPending, isError, error } = usePets()
  const pet = pets?.find((candidate) => candidate.id === petId)
  const deletePet = useDeletePet()
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!user || (pets && !pet && !deletePet.isSuccess)) {
    return <Navigate to="/inicio" replace />
  }

  const remove = () =>
    deletePet.mutate(pet!.id, {
      onSuccess: () => navigate('/perfil', { replace: true }),
    })

  return (
    <Screen
      title="Cartão do pet"
      onBack={goBack}
      footer={
        pet && (
          <>
            <ButtonLink to={`/pets/${pet.id}/editar`}>Editar cartão</ButtonLink>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Excluir pet
            </Button>
          </>
        )
      }
    >
      {isPending && <div className="spinner" role="status" aria-label="Carregando o cartão" />}
      {isError && (
        <div className="note note--error" role="alert">
          {errorMessage(error)}
        </div>
      )}
      {saved && (
        <div className="note note--success" role="status">
          Alterações salvas.
        </div>
      )}
      {saved && missingVaccines.length > 0 && (
        <div className="note note--warning" role="status">
          Estas vacinas não estão no catálogo do servidor e não foram salvas:{' '}
          {missingVaccines.join(', ')}.
        </div>
      )}
      {deletePet.isError && (
        <div className="note note--error" role="alert">
          <b>Não foi possível excluir.</b> {errorMessage(deletePet.error)}
        </div>
      )}
      {pet && <PetIdCard pet={pet} />}

      {pet && (
        <ConfirmDialog
          open={confirmOpen}
          title={`Excluir ${pet.name}?`}
          confirmLabel="Excluir pet"
          pendingLabel="Excluindo…"
          pending={deletePet.isPending}
          onConfirm={remove}
          onClose={() => setConfirmOpen(false)}
        >
          O cartão e a foto serão apagados da sua conta. Isso não pode ser desfeito.
        </ConfirmDialog>
      )}
    </Screen>
  )
}
