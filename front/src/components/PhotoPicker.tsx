import { useRef, type ChangeEvent } from 'react'
import { ACCEPTED_PHOTO_TYPES } from '../domain/constants'
import { Button } from './Button'

const ACCEPT = ACCEPTED_PHOTO_TYPES.join(',')

interface PhotoPickerProps {
  onSelect: (file: File) => void
}

/** Botões "Tirar foto" e "Galeria". */
export function PhotoPicker({ onSelect }: PhotoPickerProps) {
  const cameraInput = useRef<HTMLInputElement>(null)
  const galleryInput = useRef<HTMLInputElement>(null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // permite escolher a mesma foto outra vez
    if (file) onSelect(file)
  }

  return (
    <div className="button-row">
      <Button variant="ghost" onClick={() => cameraInput.current?.click()}>
        Tirar foto
      </Button>
      <Button variant="ghost" onClick={() => galleryInput.current?.click()}>
        Galeria
      </Button>
      <input
        ref={cameraInput}
        type="file"
        accept={ACCEPT}
        capture="environment"
        hidden
        onChange={handleChange}
        data-testid="camera-input"
      />
      <input
        ref={galleryInput}
        type="file"
        accept={ACCEPT}
        hidden
        onChange={handleChange}
        data-testid="gallery-input"
      />
    </div>
  )
}
