import { LoginForm, type LoginValues } from '../../components/organisms/LoginForm'
import type { SocialProvider } from '../../components/organisms/SocialLogins'
import { AuthTemplate } from '../../components/templates/AuthTemplate'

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
    <AuthTemplate bannerSrc="/banner-login.png" bannerAlt="Pessoa sorrindo enquanto trabalha em um computador">
      <LoginForm onSubmit={handleSubmit} onSocialLogin={handleSocialLogin} />
    </AuthTemplate>
  )
}
