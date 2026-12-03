import type { ReactNode } from 'react'
import { AppBar } from './AppBar'
import { StepIndicator, type Step } from './StepIndicator'
import { TabBar } from './TabBar'

interface ScreenProps {
  title: string
  /** Quando informado, mostra o botão "Voltar". */
  onBack?: () => void
  step?: Step
  /** Botões de ação fixos no fim da tela. */
  footer?: ReactNode
  withTabs?: boolean
  children: ReactNode
}

/** Estrutura comum das telas: barra superior, passos, conteúdo, ações e abas. */
export function Screen({ title, onBack, step, footer, withTabs, children }: ScreenProps) {
  return (
    <>
      <AppBar title={title} onBack={onBack} />
      {step && <StepIndicator {...step} />}
      <main className="screen-body">{children}</main>
      {footer && <footer className="actions">{footer}</footer>}
      {withTabs && <TabBar />}
    </>
  )
}
