import { useEffect, useRef } from 'react'
import { authState } from '../lib/authRoute'
import { ButtonLink } from './Button'

interface SaveGateDialogProps {
  open: boolean
  onClose: () => void
}

/** Avisa que salvar o cartão exige conta. Usa o <dialog> nativo (foco preso e Esc incluídos). */
export function SaveGateDialog({ open, onClose }: SaveGateDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  return (
    <dialog ref={dialog} className="sheet" aria-labelledby="save-gate-title" onClose={onClose}>
      <h2 id="save-gate-title">Para salvar, crie uma conta</h2>
      <p className="muted">
        Sem conta o cartão não fica guardado. Você pode continuar mesmo assim.
      </p>
      <ButtonLink to="/entrar" state={authState('criar', true)}>
        Criar conta e salvar
      </ButtonLink>
      <ButtonLink to="/entrar" state={authState('entrar', true)} variant="ghost">
        Já tenho conta
      </ButtonLink>
      <button type="button" className="link-button" onClick={onClose}>
        Agora não
      </button>
    </dialog>
  )
}
