import { useForm } from 'react-hook-form'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { Button } from '../components/Button'
import { Screen } from '../components/Screen'
import type { Pet } from '../domain/types'
import { useGoBack } from '../hooks/useGoBack'
import { usePets, useSavePet } from '../hooks/usePets'
import { buildPet, petToFormValues, type PetFormValues } from '../lib/pet'
import { useAuthStore } from '../stores/authStore'
import { PetFormFields } from './pet-form/PetFormFields'
import type { PetPageState } from './PetPage'

const FORM_ID = 'edit-pet-form'

function EditPetScreen({ pet }: { pet: Pet }) {
  const navigate = useNavigate()
  const goBack = useGoBack(`/pets/${pet.id}`)
  const savePet = useSavePet()
  const form = useForm<PetFormValues>({ defaultValues: petToFormValues(pet) })

  const save = (values: PetFormValues) => {
    // Mesmo id, código, foto e data de emissão: o servidor atualiza o pet existente.
    const updated = buildPet(values, {
      species: pet.species,
      photoUrl: pet.photoUrl,
      id: pet.id,
      cardCode: pet.cardCode,
      issuedAt: pet.issuedAt,
    })
    savePet.mutate(updated, {
      onSuccess: ({ missingVaccines }) =>
        navigate(`/pets/${pet.id}`, {
          replace: true,
          state: { saved: true, missingVaccines } satisfies PetPageState,
        }),
    })
  }

  return (
    <Screen
      title="Editar cartão"
      onBack={goBack}
      footer={
        <>
          <Button type="submit" form={FORM_ID} disabled={savePet.isPending}>
            {savePet.isPending ? 'Salvando…' : 'Salvar alterações'}
          </Button>
          <Button variant="ghost" onClick={goBack} disabled={savePet.isPending}>
            Cancelar
          </Button>
        </>
      }
    >
      {savePet.isError && (
        <div className="note note--error" role="alert">
          <b>Não foi possível salvar.</b> {errorMessage(savePet.error)}
        </div>
      )}
      <PetFormFields formId={FORM_ID} form={form} species={pet.species} onSubmit={save} />
    </Screen>
  )
}

/** Edição de um pet salvo: nome, idade, raça, donos, vacinas e o que aparece no cartão. */
export function EditPetPage() {
  const { petId } = useParams()
  const user = useAuthStore((state) => state.user)
  const { data: pets, isPending } = usePets()
  const pet = pets?.find((candidate) => candidate.id === petId)

  if (!user || (pets && !pet)) {
    return <Navigate to="/inicio" replace />
  }
  if (isPending || !pet) {
    return (
      <Screen title="Editar cartão">
        <div className="spinner" role="status" aria-label="Carregando o pet" />
      </Screen>
    )
  }
  // key: se o pet mudar no servidor, o formulário recomeça com os dados novos.
  return <EditPetScreen key={pet.id} pet={pet} />
}
