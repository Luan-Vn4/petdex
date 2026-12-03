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

function BestGuess({ species, prediction }: { species: Species; prediction: BreedPrediction }) {
  return (
    <div>
      <span className="chip">{SPECIES_LABEL[species]}</span>
      <p className="result-breed">{prediction.breed}</p>
      <p className="muted">{formatPercent(prediction.confidence)} de confiança</p>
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
          {result.lowConfidence ? (
            <div className="note note--warning">
              <b>Não tenho certeza.</b> Nenhuma raça teve confiança suficiente. Veja as mais
              prováveis ou tente uma foto melhor.
            </div>
          ) : (
            <BestGuess species={result.species} prediction={result.predictions[0]} />
          )}
          <PredictionList predictions={result.predictions} />
          <ModelPicker onChange={onChangeModel} />
        </>
      )}
    </Screen>
  )
}
