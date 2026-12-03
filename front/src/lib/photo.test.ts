import { describe, expect, it } from 'vitest'
import { MAX_PHOTO_BYTES } from '../domain/constants'
import { validatePhoto } from './photo'

const photo = (type: string, size = 1000) => {
  const file = new File(['x'], 'pet', { type })
  Object.defineProperty(file, 'size', { value: size })
  return file
}

describe('validatePhoto', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('aceita %s', (type) => {
    expect(validatePhoto(photo(type))).toBeNull()
  })

  it('recusa formatos que não são jpg, png ou webp', () => {
    expect(validatePhoto(photo('image/gif'))).toMatch(/formato/i)
    expect(validatePhoto(photo('application/pdf'))).toMatch(/formato/i)
  })

  it('recusa fotos acima de 5 MB', () => {
    expect(validatePhoto(photo('image/png', MAX_PHOTO_BYTES))).toBeNull()
    expect(validatePhoto(photo('image/png', MAX_PHOTO_BYTES + 1))).toMatch(/5 MB/)
  })
})
