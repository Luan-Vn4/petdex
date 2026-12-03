import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Screen } from '../components/Screen'
import type { BreedPrediction, Species } from '../domain/types'
import { useGoBack } from '../hooks/useGoBack'
import { buildPet, emptyPetForm, petToFormValues, type PetFormValues } from '../lib/pet'
import { useDraftStore } from '../stores/draftStore'
import { PetFormFields } from './pet-form/PetFormFields'

const FORM_ID = 'pet-form'

interface PetFormScreenProps {
  species: Species
  predictions: BreedPrediction[]
  photoUrl: string
}

function PetFormScreen({ species, predictions, photoUrl }: PetFormScreenProps) {
  const navigate = useNavigate()
  const goBack = useGoBack('/identificar')
  const card = useDraftStore((state) => state.card)
  const setCard = useDraftStore((state) => state.setCard)

  // Ao voltar do cartão, o formulário reabre com o que já foi preenchido.
  const form = useForm<PetFormValues>({
    defaultValues: card ? petToFormValues(card) : emptyPetForm(predictions[0].breedId),
  })

  const generateCard = (values: PetFormValues) => {
    // Ao regerar o cartão de um pet já salvo, mantém id e código para atualizar o mesmo registro.
    setCard(
      buildPet(values, {
        species,
        photoUrl,
        id: card?.id,
        cardCode: card?.cardCode,
        issuedAt: card?.cardCode ? card.issuedAt : undefined,
      }),
    )
    navigate('/cartao')
  }

  return (
    <Screen
      title="Dados do pet"
      onBack={goBack}
      step={{ current: 3, label: 'Dados' }}
      footer={
        <Button type="submit" form={FORM_ID}>
          Gerar cartão
        </Button>
      }
    >
      <PetFormFields
        formId={FORM_ID}
        form={form}
        species={species}
        suggestions={predictions}
        onSubmit={generateCard}
      />
    </Screen>
  )
}

export function PetFormPage() {
  const photo = useDraftStore((state) => state.photo)
  const result = useDraftStore((state) => state.result)

  // Sem foto analisada não há o que preencher (ex.: página recarregada).
  if (!photo || !result?.isPet) {
    return <Navigate to="/identificar" replace />
  }
  return (
    <PetFormScreen
      species={result.species}
      predictions={result.predictions}
      photoUrl={photo.url}
    />
  )
}
