import { useState, type SubmitEvent } from 'react'
import { Alert } from '../../atoms/Alert'
import { Button } from '../../atoms/Button'
import { Icon } from '../../atoms/Icon'
import { AuthFooterLink } from '../../molecules/AuthFooterLink'
import { AuthHeader } from '../../molecules/AuthHeader'
import { FormField } from '../../molecules/FormField'
import { RememberForgotRow } from '../../molecules/RememberForgotRow'
import { SocialLogins, type SocialProvider } from '../SocialLogins'

export type LoginValues = { identifier: string; password: string; remember: boolean }

type LoginFormProps = {
  onSubmit: (values: LoginValues) => void
  onSocialLogin: (provider: SocialProvider) => void
  /** Why the last submit failed. */
  error?: string
  /** A submit is in progress: further ones are ignored. */
  pending?: boolean
}

export function LoginForm({ onSubmit, onSocialLogin, error, pending = false }: LoginFormProps) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    if (pending) return
    onSubmit({ identifier, password, remember })
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-10 lg:px-3.5">
        <AuthHeader title="Login" subtitle="Boas-vindas! Faça seu login." />

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField
            label="Email ou usuário"
            name="identifier"
            autoComplete="username"
            placeholder="usuario123"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <div className="flex flex-col gap-2">
            <FormField
              label="Senha"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="******"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <RememberForgotRow remember={remember} onRememberChange={setRemember} forgotHref="#" />
          </div>
          {error && <Alert>{error}</Alert>}
          <div className="mt-4">
            <Button type="submit" aria-disabled={pending} icon={<Icon name="arrow-right" className="size-4.5" />}>
              Login
            </Button>
          </div>
        </form>
      </div>

      <div className="flex flex-col gap-6">
        <SocialLogins onSelect={onSocialLogin} />
        <AuthFooterLink
          question="Ainda não tem conta?"
          linkLabel="Crie seu cadastro!"
          href="/cadastro"
          icon={<Icon name="clipboard" className="size-6" />}
        />
      </div>
    </div>
  )
}
