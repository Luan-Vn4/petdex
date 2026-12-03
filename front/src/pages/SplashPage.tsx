import dexMascot from '../assets/dex.jpg'
import { ButtonLink } from '../components/Button'
import { authState } from '../lib/authRoute'

export function SplashPage() {
  return (
    <main className="splash">
      <div className="splash__content">
        <img className="splash__mascot" src={dexMascot} alt="Dex, o mascote do Petdex" />
        <h1>Petdex</h1>
        <p className="splash__lead">
          Descubra a raça do seu pet e crie o cartão de identidade dele.
        </p>
      </div>
      <div className="actions">
        <ButtonLink to="/inicio">Começar sem conta</ButtonLink>
        <ButtonLink to="/entrar" state={authState('entrar')} variant="ghost">
          Já tenho conta
        </ButtonLink>
        <p className="help help--center">Para reconhecer a raça, não precisa de conta.</p>
      </div>
    </main>
  )
}
