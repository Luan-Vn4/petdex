import { vi } from 'vitest'
import type { PetDto } from '../api/pets'
import type { VaccineDto } from '../api/vaccines'

/** Top-3 que cada modelo "vê" na foto de teste (ids e nomes de labels.json). */
const PREDICTIONS: Record<string, { breedId: number; breed: string; confidence: number }[]> = {
  cnn: [
    { breedId: 31, breed: 'Shiba Inu', confidence: 0.8 },
    { breedId: 24, breed: 'Pomeranian', confidence: 0.1 },
    { breedId: 4, breed: 'Beagle', confidence: 0.03 },
  ],
  rnn: [
    { breedId: 31, breed: 'Shiba Inu', confidence: 0.36 },
    { breedId: 24, breed: 'Pomeranian', confidence: 0.22 },
    { breedId: 17, breed: 'Japanese Chin', confidence: 0.07 },
  ],
  mlp: [
    { breedId: 28, breed: 'Saint Bernard', confidence: 0.12 },
    { breedId: 17, breed: 'Japanese Chin', confidence: 0.07 },
    { breedId: 35, breed: 'Wheaten Terrier', confidence: 0.07 },
  ],
}

/**
 * Imitação em memória do back Spring (rotas /api/v1/...), instalada no lugar do
 * `fetch`. Segue os mesmos formatos de resposta e de erro (`{ code, message }`).
 */
export function installFakeBackend() {
  const users: { id: string; name: string; email: string; password: string }[] = []
  const pets: (PetDto & { userId: string })[] = []
  const vaccines: VaccineDto[] = [
    { id: 'vac-raiva-dog', name: 'Antirrábica', species: 'DOG' },
    { id: 'vac-v10', name: 'V10 (múltipla)', species: 'DOG' },
    { id: 'vac-raiva-cat', name: 'Antirrábica', species: 'CAT' },
  ]
  const requests: { method: string; path: string; body: unknown }[] = []
  const models = [
    { id: 'mlp', name: 'MLP', top1Accuracy: 0.12, top3Accuracy: 0.3, speciesAccuracy: 0.63, recommended: false },
    { id: 'cnn', name: 'CNN', top1Accuracy: 0.45, top3Accuracy: 0.72, speciesAccuracy: 0.88, recommended: true },
    { id: 'rnn', name: 'RNN', top1Accuracy: 0.28, top3Accuracy: 0.52, speciesAccuracy: 0.79, recommended: false },
  ]

  const json = (status: number, body?: unknown) =>
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  const error = (status: number, code: string, message: string) => json(status, { code, message })

  const tokenOf = (id: string) => `token-${id}`
  const authResponse = (user: (typeof users)[number]) => ({
    accessToken: tokenOf(user.id),
    tokenType: 'Bearer',
    expiresIn: 86400,
    user: { id: user.id, name: user.name, email: user.email },
  })

  const fetchMock = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(input), 'http://localhost')
    const method = init.method ?? 'GET'
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body
    requests.push({ method, path: url.pathname, body })

    const auth = new Headers(init.headers).get('Authorization')
    const user = users.find((candidate) => auth === `Bearer ${tokenOf(candidate.id)}`)
    const route = `${method} ${url.pathname}`

    if (route === 'POST /api/v1/auth/register') {
      if (users.some((existing) => existing.email === body.email)) {
        return error(409, 'email_in_use', 'Este e-mail já está cadastrado.')
      }
      const created = { id: `user-${users.length + 1}`, ...body }
      users.push(created)
      return json(201, authResponse(created))
    }
    if (route === 'POST /api/v1/auth/login') {
      const found = users.find((u) => u.email === body.email && u.password === body.password)
      return found
        ? json(200, authResponse(found))
        : error(401, 'invalid_credentials', 'E-mail ou senha inválidos.')
    }
    if (route === 'GET /api/v1/models') return json(200, models)
    if (route === 'POST /api/v1/predict') {
      const model = (body instanceof FormData && String(body.get('model') ?? '')) || 'cnn'
      const top3 = PREDICTIONS[model]
      if (!top3) return error(400, 'invalid_model', `Modelo desconhecido: ${model}.`)
      return json(200, {
        requestId: 'req-1',
        imageId: null,
        model,
        isPet: true,
        species: 'DOG',
        lowConfidence: top3[0].confidence < 0.5,
        predictions: top3,
      })
    }

    if (!user) return new Response(null, { status: 401 })

    if (route === 'GET /api/v1/auth/me') return json(200, authResponse(user).user)
    if (route === 'POST /api/v1/auth/logout') return json(204)
    if (route === 'GET /api/v1/catalog/vaccines') {
      return json(200, vaccines.filter((v) => v.species === url.searchParams.get('species')))
    }
    if (route === 'GET /api/v1/pets') {
      return json(200, pets.filter((pet) => pet.userId === user.id))
    }
    const petRoute = /^(PATCH|DELETE) \/api\/v1\/pets\/([^/]+)$/.exec(route)
    if (petRoute) {
      const index = pets.findIndex((saved) => saved.id === petRoute[2] && saved.userId === user.id)
      if (index < 0) return error(404, 'pet_not_found', 'Pet não encontrado.')
      if (petRoute[1] === 'DELETE') {
        pets.splice(index, 1)
        return new Response(null, { status: 204 })
      }
      const pet = pets[index]
      for (const field of ['name', 'ageValue', 'ageUnit', 'breedId', 'owners', 'cardFields'] as const) {
        if (body[field] !== undefined) Object.assign(pet, { [field]: body[field] })
      }
      if (body.vaccineIds) {
        pet.vaccines = vaccines
          .filter((v) => body.vaccineIds.includes(v.id))
          .map(({ id, name }) => ({ id, name }))
      }
      return json(200, pet)
    }
    const photoRoute = /^POST \/api\/v1\/pets\/([^/]+)\/photo$/.exec(route)
    if (photoRoute) {
      const pet = pets.find((saved) => saved.id === photoRoute[1] && saved.userId === user.id)
      if (!pet) return error(404, 'pet_not_found', 'Pet não encontrado.')
      if (!(body instanceof FormData) || !(body.get('image') instanceof Blob)) {
        return error(400, 'invalid_image', 'Envie uma imagem.')
      }
      pet.photoUrl = `/api/v1/photos/${pet.id}.jpg`
      return json(200, pet)
    }
    if (route === 'POST /api/v1/pets') {
      const pet = {
        id: `pet-${pets.length + 1}`,
        userId: user.id,
        name: body.name,
        ageValue: body.ageValue,
        ageUnit: body.ageUnit,
        species: body.species,
        breedId: body.breedId,
        cardCode: `PET-${String(pets.length + 1).padStart(8, '0')}`,
        photoUrl: null,
        owners: body.owners,
        vaccines: vaccines.filter((v) => body.vaccineIds.includes(v.id)).map(({ id, name }) => ({ id, name })),
        cardFields: body.cardFields,
        createdAt: new Date().toISOString(),
      }
      pets.push(pet)
      return json(201, pet)
    }
    return error(404, 'not_found', `Rota não simulada: ${route}`)
  })

  vi.stubGlobal('fetch', fetchMock)
  return { users, pets, requests }
}
