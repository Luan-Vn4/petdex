import { Button } from '../../components/Button'
import { PhotoFrame } from '../../components/PhotoFrame'
import { Screen } from '../../components/Screen'

interface AnalyzingScreenProps {
  photoUrl: string
  onCancel: () => void
}

export function AnalyzingScreen({ photoUrl, onCancel }: AnalyzingScreenProps) {
  return (
    <Screen
      title="Analisando"
      onBack={onCancel}
      step={{ current: 1, label: 'Foto' }}
      footer={
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      }
    >
      <PhotoFrame src={photoUrl} alt="Foto enviada" />
      <div className="spinner" role="status" aria-label="Analisando" />
      <p className="muted center">Analisando a foto…</p>
    </Screen>
  )
}
