import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { Button, ButtonLink } from '../components/Button'
import { PetIdCard } from '../components/PetIdCard'
import { SaveGateDialog } from '../components/SaveGateDialog'
import { Screen } from '../components/Screen'
import type { Pet } from '../domain/types'
import { useGoBack } from '../hooks/useGoBack'
import { useSavePet } from '../hooks/usePets'
import { useAuthStore } from '../stores/authStore'
import { useDraftStore } from '../stores/draftStore'

function DraftCardScreen({ card }: { card: Pet }) {
  const navigate = useNavigate()
  const goBack = useGoBack('/dados')
  const user = useAuthStore((state) => state.user)
  const isSaved = useDraftStore((state) => state.saved)
  const markSaved = useDraftStore((state) => state.markSaved)
  const resetDraft = useDraftStore((state) => state.reset)
  const [gateOpen, setGateOpen] = useState(false)
  const savePet = useSavePet()
  const missingVaccines = savePet.data?.missingVaccines ?? []
  const photoFailed = savePet.data?.photoFailed ?? false

  const { mutate } = savePet
  const save = () => mutate(card, { onSuccess: ({ pet }) => markSaved(pet) })

  // Quem pediu para salvar antes de entrar na conta volta para cá já logado.
  // Lê o store na hora (e não o valor do render) para não salvar duas vezes no StrictMode.
  useEffect(() => {
    const draft = useDraftStore.getState()
    if (user && draft.pendingSave) {
      draft.setPendingSave(false)
      mutate(card, { onSuccess: ({ pet }) => markSaved(pet) })
    }
  }, [user, card, mutate, markSaved])

  const handleSave = () => (user ? save() : setGateOpen(true))

  const identifyAnother = () => {
    resetDraft()
    navigate('/identificar')
  }

  return (
    <Screen
      title="Cartão pronto"
      onBack={goBack}
      step={{ current: 4, label: 'Cartão' }}
      footer={
        <>
          {isSaved ? (
            <ButtonLink to="/perfil">Ver meus pets</ButtonLink>
          ) : (
            <Button variant="sun" onClick={handleSave} disabled={savePet.isPending}>
              {savePet.isPending ? 'Salvando…' : card.cardCode ? 'Salvar alterações' : 'Salvar pet'}
            </Button>
          )}
          <Button variant="ghost" onClick={identifyAnother}>
            Identificar outro pet
          </Button>
        </>
      }
    >
      {isSaved && (
        <div className="note note--success" role="status">
          Pet salvo em Meus pets.
        </div>
      )}
      {isSaved && missingVaccines.length > 0 && (
        <div className="note note--warning" role="status">
          Estas vacinas não estão no catálogo do servidor e não foram salvas:{' '}
          {missingVaccines.join(', ')}.
        </div>
      )}
      {isSaved && photoFailed && (
        <div className="note note--warning" role="status">
          O pet foi salvo, mas a foto não pôde ser enviada. Gere o cartão de novo para tentar outra vez.
        </div>
      )}
      {savePet.isError && (
        <div className="note note--error" role="alert">
          <b>Não foi possível salvar.</b> {errorMessage(savePet.error)}
        </div>
      )}
      <PetIdCard pet={card} />
      {!isSaved && (
        <p className="help">
          Este cartão ainda não foi salvo. Para guardar, toque em “Salvar pet”.
        </p>
      )}
      <SaveGateDialog open={gateOpen} onClose={() => setGateOpen(false)} />
    </Screen>
  )
}

export function CardPage() {
  const card = useDraftStore((state) => state.card)

  if (!card) {
    return <Navigate to="/inicio" replace />
  }
  return <DraftCardScreen card={card} />
}
