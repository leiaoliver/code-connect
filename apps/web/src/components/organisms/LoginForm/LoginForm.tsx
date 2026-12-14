import { useState, type SubmitEvent } from 'react'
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
}

export function LoginForm({ onSubmit, onSocialLogin }: LoginFormProps) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    onSubmit({ identifier, password, remember })
  }

  return (
    <div className="flex flex-col gap-8">
      <AuthHeader title="Login" subtitle="Boas-vindas! Faça seu login." />

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-4">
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
        <div className="mt-4">
          <Button type="submit" icon={<Icon name="arrow-right" />}>
            Login
          </Button>
        </div>
      </form>

      <SocialLogins onSelect={onSocialLogin} />

      <AuthFooterLink
        question="Ainda não tem conta?"
        linkLabel="Crie seu cadastro!"
        href="#"
        icon={<Icon name="clipboard" />}
      />
    </div>
  )
}
