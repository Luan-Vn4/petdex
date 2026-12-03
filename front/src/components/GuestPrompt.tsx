import { authState } from '../lib/authRoute'
import { ButtonLink } from './Button'

/** Convite para criar conta, exibido a quem está usando o app sem login. */
export function GuestPrompt() {
  return (
    <div className="panel">
      <h2>Você está sem conta</h2>
      <p className="muted">
        Dá para reconhecer a raça normalmente. Só não conseguimos guardar o registro do seu pet.
      </p>
      <div className="button-row">
        <ButtonLink to="/entrar" state={authState('criar')}>
          Criar conta
        </ButtonLink>
        <ButtonLink to="/entrar" state={authState('entrar')} variant="ghost">
          Entrar
        </ButtonLink>
      </div>
    </div>
  )
}
