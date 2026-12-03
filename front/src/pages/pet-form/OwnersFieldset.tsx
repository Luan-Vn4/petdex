import { useFieldArray, useFormContext } from 'react-hook-form'
import { Field } from '../../components/Field'
import { MAX_OWNERS, MAX_OWNER_NAME_LENGTH } from '../../domain/constants'
import type { PetFormValues } from '../../lib/pet'

export function OwnersFieldset() {
  const { register, control } = useFormContext<PetFormValues>()
  const { fields, append, remove } = useFieldArray({ control, name: 'owners' })

  return (
    <fieldset className="fieldset">
      <legend>
        Donos <span className="tag">opcional, até {MAX_OWNERS}</span>
      </legend>

      {fields.map((field, index) => (
        <div key={field.id} className="field-row field-row--action">
          <Field label={`Nome do dono ${index + 1}`}>
            {(a11y) => (
              <input
                {...a11y}
                type="text"
                autoComplete="off"
                autoCapitalize="words"
                maxLength={MAX_OWNER_NAME_LENGTH}
                {...register(`owners.${index}.name`)}
              />
            )}
          </Field>
          {index > 0 ? (
            <button
              type="button"
              className="link-button"
              aria-label={`Remover dono ${index + 1}`}
              onClick={() => remove(index)}
            >
              Remover
            </button>
          ) : (
            <span />
          )}
        </div>
      ))}

      {fields.length < MAX_OWNERS && (
        <button type="button" className="link-button" onClick={() => append({ name: '' })}>
          + Adicionar outro dono
        </button>
      )}
    </fieldset>
  )
}
