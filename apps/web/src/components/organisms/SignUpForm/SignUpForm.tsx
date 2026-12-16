import { useState, type SubmitEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Checkbox } from '../../atoms/Checkbox'
import { Icon } from '../../atoms/Icon'
import { AuthFooterLink } from '../../molecules/AuthFooterLink'
import { AuthHeader } from '../../molecules/AuthHeader'
import { FormField } from '../../molecules/FormField'
import { SocialLogins, type SocialProvider } from '../SocialLogins'

export type SignUpValues = { name: string; email: string; password: string; remember: boolean }

type SignUpFormProps = {
  onSubmit: (values: SignUpValues) => void
  onSocialLogin: (provider: SocialProvider) => void
}

export function SignUpForm({ onSubmit, onSocialLogin }: SignUpFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault()
    onSubmit({ name, email, password, remember })
  }

  return (
    <div className="flex flex-col gap-8">
      <AuthHeader title="Cadastro" subtitle="Olá! Preencha seus dados." />

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField
          label="Nome"
          name="name"
          autoComplete="name"
          placeholder="Nome completo"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Digite seu email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="flex flex-col items-start gap-2 *:first:w-full">
          <FormField
            label="Senha"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="******"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Checkbox label="Lembrar-me" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        </div>
        <div className="mt-4">
          <Button type="submit" icon={<Icon name="arrow-right" className="size-4.5" />}>
            Cadastrar
          </Button>
        </div>
      </form>

      <div className="flex flex-col gap-6">
        <SocialLogins onSelect={onSocialLogin} />
        <AuthFooterLink
          layout="inline"
          question="Já tem conta?"
          linkLabel="Faça seu login!"
          href="/login"
          icon={<Icon name="login" className="size-6" />}
        />
      </div>
    </div>
  )
}
