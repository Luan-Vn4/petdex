import { vi } from 'vitest'
import type { PetDto } from '../api/pets'
import type { VaccineDto } from '../api/vaccines'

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
    if (url.pathname === '/api/v1/predict') {
      return error(503, 'model_unavailable', 'O serviço de reconhecimento ainda não está configurado.')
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
