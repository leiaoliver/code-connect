import { LoginForm, type LoginValues } from '../../components/organisms/LoginForm'
import type { SocialProvider } from '../../components/organisms/SocialLogins'
import { AuthTemplate, type AuthBanner } from '../../components/templates/AuthTemplate'

const banner: AuthBanner = {
  mobile: { src: '/banner-login-mobile.webp', width: 296, height: 360 },
  tablet: { src: '/banner-login-tablet.webp', width: 481, height: 415 },
  desktop: { src: '/banner-login.webp', width: 407, height: 628 },
  alt: 'Pessoa sorrindo enquanto trabalha em um computador',
}

// TODO: call the API once it has authentication endpoints.
function handleSubmit({ identifier, remember }: LoginValues) {
  console.log('login', { identifier, remember })
}

// TODO: start the OAuth flow.
function handleSocialLogin(provider: SocialProvider) {
  console.log('social login', provider)
}

export function LoginPage() {
  return (
    <AuthTemplate banner={banner}>
      <LoginForm onSubmit={handleSubmit} onSocialLogin={handleSocialLogin} />
    </AuthTemplate>
  )
}
