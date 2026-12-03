import { useIdentifyBreed } from '../hooks/useIdentifyBreed'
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

  if (!photo) {
    return <PickPhotoScreen onAnalyze={analysis.identify} />
  }
  if (analysis.isPending) {
    return <AnalyzingScreen photoUrl={photo.url} onCancel={analysis.cancel} />
  }
  if (analysis.isError) {
    return (
      <AnalysisErrorScreen
        photoUrl={photo.url}
        message={analysis.errorMessage}
        onRetry={() => analysis.identify(photo.file)}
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
      />
    )
  }
  return <PickPhotoScreen onAnalyze={analysis.identify} />
}
