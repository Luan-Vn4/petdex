import { FormProvider, type UseFormReturn } from 'react-hook-form'
import { Field } from '../../components/Field'
import { breedsOf } from '../../domain/breeds'
import { CARD_FIELDS, CARD_FIELD_LABEL, MAX_PET_AGE, MAX_PET_NAME_LENGTH } from '../../domain/constants'
import type { BreedPrediction, Species } from '../../domain/types'
import { useVaccineNames } from '../../hooks/useVaccines'
import type { PetFormValues } from '../../lib/pet'
import { CheckboxGroup } from './CheckboxGroup'
import { OwnersFieldset } from './OwnersFieldset'

interface PetFormFieldsProps {
  formId: string
  form: UseFormReturn<PetFormValues>
  species: Species
  /** Sugestões da IA (criação). Sem elas (edição), a lista mostra todas as raças da espécie. */
  suggestions?: BreedPrediction[]
  onSubmit: (values: PetFormValues) => void
}

/** Campos "Dados do pet", usados ao criar o cartão e ao editar um pet salvo. */
export function PetFormFields({ formId, form, species, suggestions, onSubmit }: PetFormFieldsProps) {
  const { register, handleSubmit, formState } = form
  const { errors } = formState
  const vaccineNames = useVaccineNames(species)

  // Sugestões da IA primeiro; o resto das raças da espécie para corrigir se preciso.
  const suggestedIds = new Set(suggestions?.map((prediction) => prediction.breedId))
  const otherBreeds = breedsOf(species).filter((breed) => !suggestedIds.has(breed.id))
  const breedOptions = otherBreeds.map((breed) => (
    <option key={breed.id} value={breed.id}>
      {breed.name}
    </option>
  ))

  return (
    <FormProvider {...form}>
      <form id={formId} className="stack" noValidate onSubmit={handleSubmit(onSubmit)}>
        <p className="help">Campos com “obrigatório” precisam ser preenchidos. O resto é opcional.</p>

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
                validate: (name) => name.trim() !== '' || 'Digite o nome do pet.',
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

        <Field
          label="Raça"
          tag={suggestions ? 'sugerida pela IA' : undefined}
          help={suggestions ? 'Troque se a sugestão não estiver certa.' : undefined}
        >
          {(a11y) => (
            <select {...a11y} {...register('breedId')}>
              {suggestions ? (
                <>
                  <optgroup label="Sugeridas pela IA">
                    {suggestions.map((prediction) => (
                      <option key={prediction.breedId} value={prediction.breedId}>
                        {prediction.breed}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Outras raças">{breedOptions}</optgroup>
                </>
              ) : (
                breedOptions
              )}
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
  )
}
