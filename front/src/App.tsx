import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { MockScenarioPicker } from './components/MockScenarioPicker'
import { usePhoneFrame } from './hooks/usePhoneFrame'
import { useRestoreSession } from './hooks/useSession'
import { AuthPage } from './pages/AuthPage'
import { CardPage } from './pages/CardPage'
import { EditPetPage } from './pages/EditPetPage'
import { HomePage } from './pages/HomePage'
import { IdentifyPage } from './pages/IdentifyPage'
import { PetFormPage } from './pages/PetFormPage'
import { PetPage } from './pages/PetPage'
import { ProfilePage } from './pages/ProfilePage'
import { SplashPage } from './pages/SplashPage'
import { usePreferencesStore } from './stores/preferencesStore'

const LARGE_TEXT_SIZE = '118%'

export default function App() {
  const largeText = usePreferencesStore((state) => state.largeText)
  useRestoreSession()
  usePhoneFrame()

  useEffect(() => {
    document.documentElement.style.fontSize = largeText ? LARGE_TEXT_SIZE : ''
  }, [largeText])

  return (
    <>
      {import.meta.env.VITE_MOCK_PREDICT === 'true' && <MockScenarioPicker />}
      <div className="app">
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/inicio" element={<HomePage />} />
          <Route path="/identificar" element={<IdentifyPage />} />
          <Route path="/dados" element={<PetFormPage />} />
          <Route path="/cartao" element={<CardPage />} />
          <Route path="/pets/:petId" element={<PetPage />} />
          <Route path="/pets/:petId/editar" element={<EditPetPage />} />
          <Route path="/entrar" element={<AuthPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  )
}
