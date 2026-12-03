import dexMascot from '../assets/dex.jpg'
import { ButtonLink } from '../components/Button'
import { MyPetsSection } from '../components/MyPetsSection'
import { Screen } from '../components/Screen'
import { useAuthStore } from '../stores/authStore'

export function HomePage() {
  const user = useAuthStore((state) => state.user)

  return (
    <Screen title="Início" withTabs>
      <p>{user ? <>Olá, <b>{user.name}</b>!</> : 'Olá, visitante!'}</p>

      <section className="hero">
        <img className="hero__mascot" src={dexMascot} alt="Dex, o mascote do Petdex" />
        <h2>Qual é a raça do seu pet?</h2>
        <p>Envie uma foto de cachorro ou gato e veja o resultado em segundos.</p>
        <ButtonLink to="/identificar" variant="sun">
          Identificar raça
        </ButtonLink>
      </section>

      <MyPetsSection />
    </Screen>
  )
}
