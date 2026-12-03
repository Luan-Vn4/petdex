import { ACCEPTED_PHOTO_TYPES, MAX_PHOTO_BYTES } from '../domain/constants'

/** Retorna a mensagem de erro para o usuário, ou null quando a foto é válida. */
export function validatePhoto(file: File): string | null {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    return 'Formato não aceito. Use jpg, png ou webp.'
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return 'A foto passa de 5 MB. Escolha uma menor.'
  }
  return null
}

export function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

/** Converte a data URL da foto escolhida de volta em arquivo, para enviar ao servidor. */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data] = dataUrl.split(',')
  const type = /^data:([^;]+)/.exec(header)?.[1] ?? 'application/octet-stream'
  const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
  return new Blob([bytes], { type })
}
