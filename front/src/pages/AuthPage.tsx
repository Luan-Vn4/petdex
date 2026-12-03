import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { login, register as registerAccount } from '../api/auth'
import { errorMessage } from '../api/client'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Screen } from '../components/Screen'
import { MAX_PASSWORD_LENGTH, MAX_USER_NAME_LENGTH } from '../domain/constants'
import { useGoBack } from '../hooks/useGoBack'
import { parseAuthState, type AuthMode } from '../lib/authRoute'
import { useAuthStore } from '../stores/authStore'
import { useDraftStore } from '../stores/draftStore'

const FORM_ID = 'auth-form'
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/
const MIN_PASSWORD_LENGTH = 8

interface AuthFormValues {
  name: string
  email: string
  password: string
}

export function AuthPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const { mode: initialMode, saveDraftPet } = parseAuthState(state)
  const goBack = useGoBack(saveDraftPet ? '/cartao' : '/inicio')

  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [showPassword, setShowPassword] = useState(false)

  const setSession = useAuthStore((store) => store.setSession)
  const hasDraftCard = useDraftStore((store) => store.card !== null)
  const setPendingSave = useDraftStore((store) => store.setPendingSave)

  // O campo de nome só existe ao criar conta; shouldUnregister o descarta ao trocar de modo.
  const { register, handleSubmit, clearErrors, formState } = useForm<AuthFormValues>({
    shouldUnregister: true,
  })
  const { errors } = formState
  const isSignUp = mode === 'criar'

  /** Quem veio do cartão volta para ele; os demais seguem para o início. */
  const leave = () => (saveDraftPet ? goBack() : navigate('/inicio', { replace: true }))

  const authenticate = useMutation({
    mutationFn: (values: AuthFormValues) =>
      isSignUp
        ? registerAccount({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
          })
        : login({ email: values.email.trim(), password: values.password }),
    onSuccess: (session) => {
      setSession(session)
      // O cartão salva sozinho ao voltar para ele (ver CardPage).
      if (saveDraftPet && hasDraftCard) setPendingSave(true)
      leave()
    },
  })

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    clearErrors()
    authenticate.reset()
  }

  const submitLabel = isSignUp ? 'Criar conta' : 'Entrar'

  return (
    <Screen
      title={submitLabel}
      onBack={goBack}
      footer={
        <>
          <Button type="submit" form={FORM_ID} disabled={authenticate.isPending}>
            {authenticate.isPending ? 'Enviando…' : submitLabel}
          </Button>
          <Button variant="ghost" onClick={leave}>
            Continuar sem conta
          </Button>
        </>
      }
    >
      <div className="segmented" role="group" aria-label="Tipo de acesso">
        <button type="button" aria-pressed={isSignUp} onClick={() => changeMode('criar')}>
          Criar conta
        </button>
        <button type="button" aria-pressed={!isSignUp} onClick={() => changeMode('entrar')}>
          Entrar
        </button>
      </div>

      {authenticate.isError && (
        <div className="note note--error" role="alert">
          {errorMessage(authenticate.error)}
        </div>
      )}

      <form
        id={FORM_ID}
        className="stack"
        noValidate
        onSubmit={handleSubmit((values) => authenticate.mutate(values))}
      >
        {isSignUp && (
          <Field
            label="Seu nome"
            tag="obrigatório"
            help="Como devemos te chamar."
            error={errors.name?.message}
          >
            {(a11y) => (
              <input
                {...a11y}
                type="text"
                autoComplete="name"
                autoCapitalize="words"
                maxLength={MAX_USER_NAME_LENGTH}
                {...register('name', {
                  validate: (name) => name.trim() !== '' || 'Digite seu nome.',
                })}
              />
            )}
          </Field>
        )}

        <Field
          label="E-mail"
          tag="obrigatório"
          help="Ex.: ana@email.com"
          error={errors.email?.message}
        >
          {(a11y) => (
            <input
              {...a11y}
              type="email"
              inputMode="email"
              autoComplete="email"
              {...register('email', {
                validate: (email) =>
                  EMAIL_PATTERN.test(email.trim()) || 'Digite um e-mail válido, como ana@email.com.',
              })}
            />
          )}
        </Field>

        <Field
          label="Senha"
          tag="obrigatório"
          help={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres.`}
          error={errors.password?.message}
        >
          {(a11y) => (
            <div className="field-row field-row--action field-row--center">
              <input
                {...a11y}
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                maxLength={MAX_PASSWORD_LENGTH}
                {...register('password', {
                  validate: (password) =>
                    password.length >= MIN_PASSWORD_LENGTH ||
                    `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`,
                })}
              />
              <button
                type="button"
                className="link-button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          )}
        </Field>
      </form>
    </Screen>
  )
}
