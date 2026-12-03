import { useId, type ReactNode } from 'react'

interface InputA11yProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: true
}

interface FieldProps {
  label: string
  /** Texto pequeno ao lado do rótulo, como "obrigatório". */
  tag?: string
  help?: string
  error?: string
  /** Recebe os atributos de acessibilidade que devem ir no campo. */
  children: (inputProps: InputA11yProps) => ReactNode
}

/** Liga rótulo, ajuda e erro ao campo para leitores de tela. */
export function Field({ label, tag, help, error, children }: FieldProps) {
  const id = useId()
  const helpId = `${id}-help`
  const errorId = `${id}-error`
  const describedBy = [help && helpId, error && errorId].filter(Boolean).join(' ')

  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {tag && <span className="tag">{tag}</span>}
      </label>
      {children({
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {help && (
        <p className="help" id={helpId}>
          {help}
        </p>
      )}
      {error && (
        <p className="error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
