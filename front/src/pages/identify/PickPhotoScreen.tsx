import { useState } from 'react'
import { Button } from '../../components/Button'
import { ModelPicker } from '../../components/ModelPicker'
import { PhotoFrame } from '../../components/PhotoFrame'
import { PhotoPicker } from '../../components/PhotoPicker'
import { Screen } from '../../components/Screen'
import { readAsDataUrl, validatePhoto } from '../../lib/photo'
import { useDraftStore } from '../../stores/draftStore'

interface PickPhotoScreenProps {
  onAnalyze: (photo: File) => void
}

export function PickPhotoScreen({ onAnalyze }: PickPhotoScreenProps) {
  const photo = useDraftStore((state) => state.photo)
  const setPhoto = useDraftStore((state) => state.setPhoto)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const handleSelect = async (file: File) => {
    const error = validatePhoto(file)
    setPhotoError(error)
    if (error) return

    try {
      setPhoto({ file, url: await readAsDataUrl(file) })
    } catch {
      setPhotoError('Não foi possível ler a foto. Tente outra.')
    }
  }

  return (
    <Screen
      title="Identificar raça"
      step={{ current: 1, label: 'Foto' }}
      withTabs
      footer={
        <>
          <Button disabled={!photo} onClick={() => photo && onAnalyze(photo.file)}>
            Identificar raça
          </Button>
          {!photo && <p className="help help--center">Escolha uma foto para continuar.</p>}
        </>
      }
    >
      <PhotoFrame src={photo?.url} alt="Foto escolhida do pet">
        <span>
          <b>Nenhuma foto escolhida</b>
          <span className="muted">Use os botões abaixo</span>
        </span>
      </PhotoFrame>
      <PhotoPicker onSelect={handleSelect} />
      {photoError && (
        <p className="error" role="alert">
          {photoError}
        </p>
      )}
      <ModelPicker />
      <p className="help">
        Dica: foto nítida, com o pet inteiro e bem iluminado. Formatos jpg, png ou webp, até 5 MB.
      </p>
    </Screen>
  )
}
