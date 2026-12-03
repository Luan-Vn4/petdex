import { Button } from '../../components/Button'
import { PhotoFrame } from '../../components/PhotoFrame'
import { Screen } from '../../components/Screen'

interface AnalysisErrorScreenProps {
  photoUrl: string
  /** Mensagem do servidor, quando houver. */
  message: string | null
  onRetry: () => void
  onChangePhoto: () => void
}

export function AnalysisErrorScreen({ photoUrl, message, onRetry, onChangePhoto }: AnalysisErrorScreenProps) {
  return (
    <Screen
      title="Erro na análise"
      onBack={onChangePhoto}
      step={{ current: 1, label: 'Foto' }}
      footer={
        <>
          <Button onClick={onRetry}>Tentar de novo</Button>
          <Button variant="ghost" onClick={onChangePhoto}>
            Trocar foto
          </Button>
        </>
      }
    >
      <div className="note note--error" role="alert">
        <b>Não foi possível analisar agora.</b> {message ?? 'O servidor não respondeu.'} Sua foto
        continua aqui, é só tentar de novo.
      </div>
      <PhotoFrame src={photoUrl} alt="Foto escolhida" size="small" />
    </Screen>
  )
}
