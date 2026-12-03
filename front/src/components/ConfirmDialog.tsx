import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from './Button'

interface ConfirmDialogProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  /** Texto do botão enquanto a ação roda (ex.: "Excluindo…"). */
  pendingLabel?: string
  pending?: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Pede confirmação antes de uma ação destrutiva. Usa o <dialog> nativo (foco preso e Esc incluídos). */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  pendingLabel,
  pending = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  return (
    <dialog ref={dialog} className="sheet" aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId}>{title}</h2>
      <div className="muted">{children}</div>
      <Button variant="danger" onClick={onConfirm} disabled={pending}>
        {pending ? (pendingLabel ?? confirmLabel) : confirmLabel}
      </Button>
      <Button variant="ghost" onClick={onClose} disabled={pending}>
        Cancelar
      </Button>
    </dialog>
  )
}
