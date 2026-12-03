import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { ModelPicker } from '../../components/ModelPicker'
import { PhotoFrame } from '../../components/PhotoFrame'
import { Screen } from '../../components/Screen'
import { SPECIES_LABEL } from '../../domain/constants'
import type { BreedPrediction, IdentifyResult, Species } from '../../domain/types'
import { formatPercent } from '../../lib/format'

interface ResultScreenProps {
  photoUrl: string
  result: IdentifyResult
  onTryAnotherPhoto: () => void
  /** Analisa a mesma foto com outro modelo, para comparar o top-3. */
  onChangeModel: (modelId: string) => void
}

function PredictionList({ predictions }: { predictions: BreedPrediction[] }) {
  return (
    <ul className="predictions" aria-label="Raças mais prováveis">
      {predictions.map(({ breedId, breed, confidence }) => (
        <li key={breedId} className="prediction">
          <span>{breed}</span>
          <b>{formatPercent(confidence)}</b>
          <div className="prediction__track" aria-hidden="true">
            <div className="prediction__fill" style={{ width: formatPercent(confidence) }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

interface BestGuessProps {
  species: Species
  prediction: BreedPrediction
  /** Confiança abaixo do limite do servidor: o palpite aparece, mas como incerto. */
  uncertain: boolean
}

function BestGuess({ species, prediction, uncertain }: BestGuessProps) {
  const confidence = formatPercent(prediction.confidence)
  return (
    <div>
      <span className="chip">{SPECIES_LABEL[species]}</span>
      {uncertain && <p className="muted">Raça mais provável</p>}
      <p className="result-breed">{prediction.breed}</p>
      <p className="muted">
        {confidence} de confiança{uncertain && ' (baixa)'}
      </p>
    </div>
  )
}

/** Aviso de confiança baixa: o palpite continua visível; explica o que fazer em seguida. */
function LowConfidenceNote() {
  return (
    <div className="note note--warning" role="status">
      <b>Confiança baixa.</b> O modelo ficou dividido entre algumas raças. Confira as outras
      sugestões abaixo; no próximo passo você pode escolher a raça certa. Uma foto nítida, com o
      pet de frente e bem iluminado, costuma ajudar.
    </div>
  )
}

export function ResultScreen({ photoUrl, result, onTryAnotherPhoto, onChangeModel }: ResultScreenProps) {
  const navigate = useNavigate()

  return (
    <Screen
      title="Resultado"
      onBack={onTryAnotherPhoto}
      step={{ current: 2, label: 'Resultado' }}
      footer={
        result.isPet ? (
          <>
            <Button variant="sun" onClick={() => navigate('/dados')}>
              Continuar: dados do pet
            </Button>
            <Button variant="ghost" onClick={onTryAnotherPhoto}>
              Tentar outra foto
            </Button>
          </>
        ) : (
          <Button onClick={onTryAnotherPhoto}>Tentar outra foto</Button>
        )
      }
    >
      <PhotoFrame src={photoUrl} alt="Foto enviada" size="small" />

      {!result.isPet && (
        <div className="note note--warning">
          <b>Não encontramos um cachorro ou gato.</b> Tente outra foto com o pet em destaque.
        </div>
      )}

      {result.isPet && (
        <>
          <BestGuess
            species={result.species}
            prediction={result.predictions[0]}
            uncertain={result.lowConfidence}
          />
          {result.lowConfidence && <LowConfidenceNote />}
          <PredictionList predictions={result.predictions} />
          <ModelPicker onChange={onChangeModel} />
        </>
      )}
    </Screen>
  )
}
