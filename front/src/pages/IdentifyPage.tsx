import { useIdentifyBreed } from '../hooks/useIdentifyBreed'
import { useModels } from '../hooks/useModels'
import { useDraftStore } from '../stores/draftStore'
import { AnalysisErrorScreen } from './identify/AnalysisErrorScreen'
import { AnalyzingScreen } from './identify/AnalyzingScreen'
import { PickPhotoScreen } from './identify/PickPhotoScreen'
import { ResultScreen } from './identify/ResultScreen'

/** Escolhe qual etapa da identificação mostrar: foto, análise, erro ou resultado. */
export function IdentifyPage() {
  const photo = useDraftStore((state) => state.photo)
  const result = useDraftStore((state) => state.result)
  const setResult = useDraftStore((state) => state.setResult)
  const analysis = useIdentifyBreed()
  const { selected: model } = useModels()

  const analyze = (file: File, modelId = model?.id) => analysis.identify({ photo: file, model: modelId })

  if (!photo) {
    return <PickPhotoScreen onAnalyze={analyze} />
  }
  if (analysis.isPending) {
    return <AnalyzingScreen photoUrl={photo.url} onCancel={analysis.cancel} />
  }
  if (analysis.isError) {
    return (
      <AnalysisErrorScreen
        photoUrl={photo.url}
        message={analysis.errorMessage}
        onRetry={() => analyze(photo.file)}
        onChangePhoto={analysis.reset}
      />
    )
  }
  if (result) {
    return (
      <ResultScreen
        photoUrl={photo.url}
        result={result}
        onTryAnotherPhoto={() => setResult(null)}
        onChangeModel={(modelId) => analyze(photo.file, modelId)}
      />
    )
  }
  return <PickPhotoScreen onAnalyze={analyze} />
}
