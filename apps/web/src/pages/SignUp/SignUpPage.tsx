import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SignUpForm, type SignUpValues } from '../../components/organisms/SignUpForm'
import type { SocialProvider } from '../../components/organisms/SocialLogins'
import { AuthTemplate, type AuthBanner } from '../../components/templates/AuthTemplate'
import { getErrorDetail, getErrorStatus } from '../../services/api'
import { createUser, signIn } from '../../services/auth'

const banner: AuthBanner = {
  mobile: { src: '/banner-signup-mobile.webp', width: 296, height: 360 },
  tablet: { src: '/banner-signup-tablet.webp', width: 481, height: 415 },
  desktop: { src: '/banner-signup.webp', width: 407, height: 675 },
  alt: 'Pessoa de óculos, de perfil, trabalhando em um notebook',
}

function getErrorMessage(error: unknown) {
  switch (getErrorStatus(error)) {
    case 400:
      return 'Confira os dados: informe seu nome, um nome de usuário de 3 a 30 letras sem acento, números ou _, um email válido e uma senha de 8 a 128 caracteres.'
    case 409:
      return getErrorDetail(error) === 'Username already taken'
        ? 'Este nome de usuário já está em uso. Escolha outro.'
        : 'Este email já está cadastrado. Faça seu login.'
    default:
      return 'Não foi possível concluir o cadastro. Tente novamente em instantes.'
  }
}

// TODO: start the OAuth flow.
function handleSocialLogin(provider: SocialProvider) {
  console.log('social login', provider)
}

export function SignUpPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  async function handleSubmit({ name, username, email, password, remember }: SignUpValues) {
    setError(undefined)
    setPending(true)
    try {
      await createUser({ name, username, email, password })
    } catch (error) {
      setError(getErrorMessage(error))
      setPending(false)
      return
    }
    try {
      await signIn({ email, password, remember })
      navigate('/', { replace: true })
    } catch {
      // The account exists by now, so trying to sign up again would only give a conflict.
      navigate('/login', { replace: true })
    }
  }

  return (
    <AuthTemplate banner={banner}>
      <SignUpForm onSubmit={handleSubmit} onSocialLogin={handleSocialLogin} error={error} pending={pending} />
    </AuthTemplate>
  )
}
