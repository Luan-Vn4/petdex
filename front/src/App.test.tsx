import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setMockScenario } from './api/mockIdentifyBreed'
import App from './App'
import { createQueryClient } from './queryClient'
import { useAuthStore } from './stores/authStore'
import { usePreferencesStore } from './stores/preferencesStore'
import { useDraftStore } from './stores/draftStore'
import { installFakeBackend } from './test/fakeBackend'

const ANALYSIS_TIMEOUT = { timeout: 4000 }

function renderApp() {
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return user
}

async function sendPhotoFromHome(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('link', { name: 'Começar sem conta' }))
  await user.click(screen.getByRole('link', { name: 'Identificar raça' }))
  await user.upload(
    screen.getByTestId('gallery-input'),
    new File(['foto'], 'thor.jpg', { type: 'image/jpeg' }),
  )
}

async function fillPetForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/nome do pet/i), 'Thor')
  await user.type(screen.getByRole('spinbutton', { name: /idade/i }), '2')
}

describe('fluxo do app', () => {
  let backend: ReturnType<typeof installFakeBackend>

  beforeEach(() => {
    backend = installFakeBackend()
    setMockScenario('dog')
    useAuthStore.getState().clearSession()
    useDraftStore.getState().reset()
    usePreferencesStore.setState({ modelId: null })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('analisa com o modelo escolhido e permite comparar o top-3 de outro modelo', async () => {
    vi.stubEnv('VITE_MOCK_PREDICT', 'false')
    const user = renderApp()

    await sendPhotoFromHome(user)
    const picker = await screen.findByRole('radiogroup', { name: /modelo de ia/i })
    expect(within(picker).getAllByRole('radio').map((option) => option.textContent)).toEqual([
      'CNN',
      'RNN',
      'MLP',
    ])
    expect(within(picker).getByRole('radio', { name: 'CNN' })).toBeChecked()
    expect(screen.getByText(/CNN · rede convolucional · recomendado/)).toBeInTheDocument()

    await user.click(within(picker).getByRole('radio', { name: 'RNN' }))
    await user.click(screen.getByRole('button', { name: 'Identificar raça' }))

    const top3 = await screen.findByRole('list', { name: 'Raças mais prováveis' }, ANALYSIS_TIMEOUT)
    expect(within(top3).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringContaining('Shiba Inu36%'),
      expect.stringContaining('Pomeranian22%'),
      expect.stringContaining('Japanese Chin7%'),
    ])
    // RNN deu 36%, abaixo do limite: o palpite aparece mesmo assim, com o aviso de confiança baixa.
    expect(screen.getByText('36% de confiança (baixa)')).toBeInTheDocument()
    expect(screen.getByText(/o modelo ficou dividido/i)).toBeInTheDocument()
    expect(backend.requests.at(-1)).toMatchObject({ path: '/api/v1/predict' })
    expect((backend.requests.at(-1)!.body as FormData).get('model')).toBe('rnn')

    // Trocar o modelo na tela de resultado analisa a mesma foto de novo.
    await user.click(screen.getByRole('radio', { name: 'MLP' }))
    const mlpTop3 = await screen.findByRole('list', { name: 'Raças mais prováveis' }, ANALYSIS_TIMEOUT)
    expect(await within(mlpTop3).findByText('Saint Bernard', {}, ANALYSIS_TIMEOUT)).toBeInTheDocument()
    expect(usePreferencesStore.getState().modelId).toBe('mlp')
  })

  it('identifica a raça, gera o cartão e salva no back depois de criar conta', async () => {
    const user = renderApp()

    await sendPhotoFromHome(user)
    await user.click(await screen.findByRole('button', { name: 'Identificar raça' }))

    expect(await screen.findByText('87% de confiança', {}, ANALYSIS_TIMEOUT)).toBeInTheDocument()
    expect(screen.queryByText(/o modelo ficou dividido/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuar: dados do pet' }))

    await fillPetForm(user)
    await user.click(screen.getByLabelText('Antirrábica'))
    await user.click(screen.getByRole('button', { name: 'Gerar cartão' }))

    const card = await screen.findByRole('article', { name: /thor/i })
    expect(within(card).getByText('Beagle')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Salvar pet' }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('Para salvar, crie uma conta')

    await user.click(screen.getByRole('link', { name: 'Criar conta e salvar' }))
    await user.type(screen.getByLabelText(/seu nome/i), 'Ana')
    await user.type(screen.getByLabelText(/e-mail/i), 'ana@email.com')
    await user.type(screen.getByLabelText(/senha/i), '12345678')
    await user.click(screen.getAllByRole('button', { name: 'Criar conta' }).at(-1)!)

    expect(await screen.findByText('Pet salvo em Meus pets.')).toBeInTheDocument()
    expect(useAuthStore.getState().user).toMatchObject({ name: 'Ana', email: 'ana@email.com' })
    expect(backend.pets).toHaveLength(1)
    expect(backend.pets[0]).toMatchObject({
      name: 'Thor',
      ageValue: 2,
      ageUnit: 'YEARS',
      species: 'DOG',
      breedId: 4,
      vaccines: [{ id: 'vac-raiva-dog', name: 'Antirrábica' }],
      cardFields: ['name', 'age', 'breed', 'vaccines', 'owners'],
    })
    expect(within(screen.getByRole('article')).getByText('PET-00000001')).toBeInTheDocument()

    // A foto escolhida foi enviada ao servidor e o cartão passa a usar a URL dele.
    expect(backend.pets[0].photoUrl).toBe('/api/v1/photos/pet-1.jpg')
    expect(backend.requests.some((request) => request.path === '/api/v1/pets/pet-1/photo')).toBe(true)

    await user.click(screen.getByRole('link', { name: 'Ver meus pets' }))
    expect(await screen.findByRole('link', { name: /thor/i })).toBeInTheDocument()
  })

  it('mostra o erro do back quando o login falha', async () => {
    const user = renderApp()

    await user.click(screen.getByRole('link', { name: 'Já tenho conta' }))
    await user.type(screen.getByLabelText(/e-mail/i), 'ninguem@email.com')
    await user.type(screen.getByLabelText(/senha/i), '12345678')
    await user.click(screen.getAllByRole('button', { name: 'Entrar' }).at(-1)!)

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.')
    expect(useAuthStore.getState().token).toBeNull()
  })

  it('exige nome e idade do pet para gerar o cartão', async () => {
    const user = renderApp()

    await sendPhotoFromHome(user)
    await user.click(await screen.findByRole('button', { name: 'Identificar raça' }))
    await user.click(await screen.findByRole('button', { name: 'Continuar: dados do pet' }, ANALYSIS_TIMEOUT))
    await user.click(screen.getByRole('button', { name: 'Gerar cartão' }))

    const alerts = await screen.findAllByRole('alert')
    expect(alerts.map((alert) => alert.textContent)).toEqual([
      expect.stringContaining('Digite o nome do pet'),
      expect.stringContaining('Informe a idade'),
    ])
  })

  it('permite tentar de novo quando o servidor falha', async () => {
    setMockScenario('error')
    const user = renderApp()

    await sendPhotoFromHome(user)
    await user.click(await screen.findByRole('button', { name: 'Identificar raça' }))

    expect(await screen.findByText(/não foi possível analisar/i, {}, ANALYSIS_TIMEOUT)).toBeInTheDocument()

    setMockScenario('dog')
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    expect(await screen.findByText('87% de confiança', {}, ANALYSIS_TIMEOUT)).toBeInTheDocument()
  })
})
