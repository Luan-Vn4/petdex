/**
 * O back ainda não guarda fotos (`photoUrl` vem nulo). Para o cartão salvo não
 * ficar sem foto, guardamos aqui, só nesta aba, a foto usada ao salvar cada pet.
 */
const photos = new Map<string, string>()

export const rememberPhoto = (petId: string, url: string) => {
  if (url) photos.set(petId, url)
}

export const recallPhoto = (petId: string) => photos.get(petId) ?? ''

export const forgetPhotos = () => photos.clear()
