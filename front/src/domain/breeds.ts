import type { Species } from './types'

export interface Breed {
  /** Índice da classe no modelo; é o `breedId` da API. */
  id: number
  name: string
  species: Species
}

/** Cópia de backend/models/labels.json. Mantenha as duas listas iguais. */
export const BREEDS: Breed[] = [
  { id: 0, name: 'Abyssinian', species: 'cat' },
  { id: 1, name: 'American Bulldog', species: 'dog' },
  { id: 2, name: 'American Pit Bull Terrier', species: 'dog' },
  { id: 3, name: 'Basset Hound', species: 'dog' },
  { id: 4, name: 'Beagle', species: 'dog' },
  { id: 5, name: 'Bengal', species: 'cat' },
  { id: 6, name: 'Birman', species: 'cat' },
  { id: 7, name: 'Bombay', species: 'cat' },
  { id: 8, name: 'Boxer', species: 'dog' },
  { id: 9, name: 'British Shorthair', species: 'cat' },
  { id: 10, name: 'Chihuahua', species: 'dog' },
  { id: 11, name: 'Egyptian Mau', species: 'cat' },
  { id: 12, name: 'English Cocker Spaniel', species: 'dog' },
  { id: 13, name: 'English Setter', species: 'dog' },
  { id: 14, name: 'German Shorthaired', species: 'dog' },
  { id: 15, name: 'Great Pyrenees', species: 'dog' },
  { id: 16, name: 'Havanese', species: 'dog' },
  { id: 17, name: 'Japanese Chin', species: 'dog' },
  { id: 18, name: 'Keeshond', species: 'dog' },
  { id: 19, name: 'Leonberger', species: 'dog' },
  { id: 20, name: 'Maine Coon', species: 'cat' },
  { id: 21, name: 'Miniature Pinscher', species: 'dog' },
  { id: 22, name: 'Newfoundland', species: 'dog' },
  { id: 23, name: 'Persian', species: 'cat' },
  { id: 24, name: 'Pomeranian', species: 'dog' },
  { id: 25, name: 'Pug', species: 'dog' },
  { id: 26, name: 'Ragdoll', species: 'cat' },
  { id: 27, name: 'Russian Blue', species: 'cat' },
  { id: 28, name: 'Saint Bernard', species: 'dog' },
  { id: 29, name: 'Samoyed', species: 'dog' },
  { id: 30, name: 'Scottish Terrier', species: 'dog' },
  { id: 31, name: 'Shiba Inu', species: 'dog' },
  { id: 32, name: 'Siamese', species: 'cat' },
  { id: 33, name: 'Sphynx', species: 'cat' },
  { id: 34, name: 'Staffordshire Bull Terrier', species: 'dog' },
  { id: 35, name: 'Wheaten Terrier', species: 'dog' },
  { id: 36, name: 'Yorkshire Terrier', species: 'dog' },
]

export const breedsOf = (species: Species) => BREEDS.filter((breed) => breed.species === species)

export const breedName = (id: number) =>
  BREEDS.find((breed) => breed.id === id)?.name ?? `Raça #${id}`
