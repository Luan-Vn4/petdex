import { ChevronLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { usePreferencesStore } from '../stores/preferencesStore'

interface AppBarProps {
  title: string
  onBack?: () => void
}

export function AppBar({ title, onBack }: AppBarProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const largeText = usePreferencesStore((state) => state.largeText)
  const toggleLargeText = usePreferencesStore((state) => state.toggleLargeText)

  // Ao mudar de tela, o foco vai para o título para que leitores de tela o anunciem.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [title])

  return (
    <header className="app-bar">
      {onBack && (
        <button type="button" className="back-button" onClick={onBack}>
          <ChevronLeft size={22} strokeWidth={2.5} aria-hidden="true" />
          Voltar
        </button>
      )}
      <h1 ref={titleRef} tabIndex={-1}>
        {title}
      </h1>
      <button
        type="button"
        className="text-size-button"
        aria-pressed={largeText}
        aria-label="Aumentar tamanho do texto"
        onClick={toggleLargeText}
      >
        A+
      </button>
    </header>
  )
}
