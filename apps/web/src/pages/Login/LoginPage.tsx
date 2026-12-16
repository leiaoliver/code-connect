import { useState } from 'react'
import { useNavigate } from 'react-router'
import { LoginForm, type LoginValues } from '../../components/organisms/LoginForm'
import type { SocialProvider } from '../../components/organisms/SocialLogins'
import { AuthTemplate, type AuthBanner } from '../../components/templates/AuthTemplate'
import { getErrorStatus } from '../../services/api'
import { signIn } from '../../services/auth'

const banner: AuthBanner = {
  mobile: { src: '/banner-login-mobile.webp', width: 296, height: 360 },
  tablet: { src: '/banner-login-tablet.webp', width: 481, height: 415 },
  desktop: { src: '/banner-login.webp', width: 407, height: 628 },
  alt: 'Pessoa sorrindo enquanto trabalha em um computador',
}

function getErrorMessage(error: unknown) {
  switch (getErrorStatus(error)) {
    // The API signs in by email only, so a username fails its validation.
    case 400:
      return 'Digite o email cadastrado, não o nome de usuário.'
    case 401:
      return 'Email ou senha incorretos.'
    default:
      return 'Não foi possível entrar. Tente novamente em instantes.'
  }
}

// TODO: start the OAuth flow.
function handleSocialLogin(provider: SocialProvider) {
  console.log('social login', provider)
}

export function LoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  async function handleSubmit({ identifier, password, remember }: LoginValues) {
    setError(undefined)
    setPending(true)
    try {
      await signIn({ email: identifier.trim(), password, remember })
      navigate('/', { replace: true })
    } catch (error) {
      setError(getErrorMessage(error))
      setPending(false)
    }
  }

  return (
    <AuthTemplate banner={banner}>
      <LoginForm onSubmit={handleSubmit} onSocialLogin={handleSocialLogin} error={error} pending={pending} />
    </AuthTemplate>
  )
}
