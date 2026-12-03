import { errorMessage } from '../api/client'
import { usePets } from '../hooks/usePets'
import { useAuthStore } from '../stores/authStore'
import { Button } from './Button'
import { GuestPrompt } from './GuestPrompt'
import { PetList } from './PetList'

function SavedPets() {
  const { data: pets, isPending, isError, error, refetch } = usePets()

  if (isPending) {
    return <div className="spinner" role="status" aria-label="Carregando seus pets" />
  }
  if (isError) {
    return (
      <div className="note note--error" role="alert">
        <b>Não foi possível carregar seus pets.</b> {errorMessage(error)}
        <Button variant="ghost" onClick={() => refetch()}>
          Tentar de novo
        </Button>
      </div>
    )
  }
  if (pets.length === 0) {
    return <p className="muted">Nenhum pet salvo ainda. Identifique um e crie o cartão dele.</p>
  }
  return <PetList pets={pets} />
}

export function MyPetsSection() {
  const user = useAuthStore((state) => state.user)

  return (
    <section className="section">
      <h2>Meus pets</h2>
      {user ? <SavedPets /> : <GuestPrompt />}
    </section>
  )
}
