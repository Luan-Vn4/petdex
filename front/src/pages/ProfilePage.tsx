import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { GuestPrompt } from '../components/GuestPrompt'
import { MyPetsSection } from '../components/MyPetsSection'
import { Screen } from '../components/Screen'
import { useLogout } from '../hooks/useSession'
import { useAuthStore } from '../stores/authStore'

export function ProfilePage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useLogout()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (!user) {
    return (
      <Screen title="Perfil" withTabs>
        <GuestPrompt />
      </Screen>
    )
  }
  return (
    <Screen title="Perfil" withTabs>
      <div className="panel">
        <h2>{user.name}</h2>
        <p className="muted">{user.email}</p>
      </div>
      <MyPetsSection />
      <Button variant="ghost" onClick={handleLogout}>
        Sair da conta
      </Button>
    </Screen>
  )
}
