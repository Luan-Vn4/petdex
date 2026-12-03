import { FormProvider, useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Screen } from '../components/Screen'
import { breedsOf } from '../domain/breeds'
import { CARD_FIELDS, CARD_FIELD_LABEL, MAX_PET_AGE, MAX_PET_NAME_LENGTH } from '../domain/constants'
import type { BreedPrediction, Species } from '../domain/types'
import { useGoBack } from '../hooks/useGoBack'
import { useVaccineNames } from '../hooks/useVaccines'
import { buildPet, emptyPetForm, petToFormValues, type PetFormValues } from '../lib/pet'
import { useDraftStore } from '../stores/draftStore'
import { CheckboxGroup } from './pet-form/CheckboxGroup'
import { OwnersFieldset } from './pet-form/OwnersFieldset'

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
  const vaccineNames = useVaccineNames(species)

  // Sugestões da IA primeiro; o resto das raças da espécie para corrigir se preciso.
  const suggestedIds = new Set(predictions.map((prediction) => prediction.breedId))
  const otherBreeds = breedsOf(species).filter((breed) => !suggestedIds.has(breed.id))

  // Ao voltar do cartão, o formulário reabre com o que já foi preenchido.
  const form = useForm<PetFormValues>({
    defaultValues: card ? petToFormValues(card) : emptyPetForm(predictions[0].breedId),
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState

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
      <FormProvider {...form}>
        <form id={FORM_ID} className="stack" noValidate onSubmit={handleSubmit(generateCard)}>
          <p className="help">
            Campos com “obrigatório” precisam ser preenchidos. O resto é opcional.
          </p>

          <Field
            label="Nome do pet"
            tag="obrigatório"
            help="Como você chama seu pet. Ex.: Thor"
            error={errors.name?.message}
          >
            {(a11y) => (
              <input
                {...a11y}
                type="text"
                maxLength={MAX_PET_NAME_LENGTH}
                autoComplete="off"
                autoCapitalize="words"
                {...register('name', {
                  validate: (name) => name.trim() !== '' || 'Digite o nome do pet para gerar o cartão.',
                })}
              />
            )}
          </Field>

          <Field
            label="Idade"
            tag="obrigatório"
            help="Aproximada, se não souber ao certo."
            error={errors.age?.message}
          >
            {(a11y) => (
              <div className="field-row">
                <input
                  {...a11y}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_PET_AGE}
                  placeholder="Ex.: 2"
                  {...register('age', {
                    required: 'Informe a idade, mesmo que aproximada.',
                    min: { value: 0, message: `A idade deve ficar entre 0 e ${MAX_PET_AGE}.` },
                    max: { value: MAX_PET_AGE, message: `A idade deve ficar entre 0 e ${MAX_PET_AGE}.` },
                  })}
                />
                <select aria-label="Unidade da idade" {...register('ageUnit')}>
                  <option value="anos">anos</option>
                  <option value="meses">meses</option>
                </select>
              </div>
            )}
          </Field>

          <Field label="Raça" tag="sugerida pela IA" help="Troque se a sugestão não estiver certa.">
            {(a11y) => (
              <select {...a11y} {...register('breedId')}>
                <optgroup label="Sugeridas pela IA">
                  {predictions.map((prediction) => (
                    <option key={prediction.breedId} value={prediction.breedId}>
                      {prediction.breed}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Outras raças">
                  {otherBreeds.map((breed) => (
                    <option key={breed.id} value={breed.id}>
                      {breed.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            )}
          </Field>

          <OwnersFieldset />

          <CheckboxGroup
            legend="Vacinas já tomadas"
            tag="opcional"
            name="vaccines"
            options={vaccineNames.map((vaccine) => ({ value: vaccine, label: vaccine }))}
            note="Em breve: sugestões de vacinas por raça e campanhas perto de você."
          />

          <CheckboxGroup
            legend="Mostrar no cartão"
            name="shownFields"
            options={CARD_FIELDS.map((field) => ({ value: field, label: CARD_FIELD_LABEL[field] }))}
          />
        </form>
      </FormProvider>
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
