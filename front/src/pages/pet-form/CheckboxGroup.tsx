import { useFormContext, useWatch } from 'react-hook-form'
import type { PetFormValues } from '../../lib/pet'

interface CheckboxGroupProps {
  legend: string
  tag?: string
  name: 'vaccines' | 'shownFields'
  options: { value: string; label: string }[]
  note?: string
}

/** Grupo de caixas de seleção com "Marcar todas". */
export function CheckboxGroup({ legend, tag, name, options, note }: CheckboxGroupProps) {
  const { register, control, setValue } = useFormContext<PetFormValues>()
  const selected = useWatch({ control, name })
  const allSelected = selected.length === options.length

  const toggleAll = () => setValue(name, allSelected ? [] : options.map((option) => option.value))

  return (
    <fieldset className="fieldset">
      <legend>
        {legend} {tag && <span className="tag">{tag}</span>}
      </legend>
      <p className="help" role="status">
        {selected.length} de {options.length} marcadas
      </p>
      <label className="check">
        <input type="checkbox" checked={allSelected} onChange={toggleAll} />
        <b>Marcar todas</b>
      </label>
      {options.map((option) => (
        <label key={option.value} className="check">
          <input type="checkbox" value={option.value} {...register(name)} />
          {option.label}
        </label>
      ))}
      {note && <p className="help">{note}</p>}
    </fieldset>
  )
}
