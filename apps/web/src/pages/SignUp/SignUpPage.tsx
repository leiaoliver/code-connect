import { SignUpForm, type SignUpValues } from '../../components/organisms/SignUpForm'
import type { SocialProvider } from '../../components/organisms/SocialLogins'
import { AuthTemplate, type AuthBanner } from '../../components/templates/AuthTemplate'

const banner: AuthBanner = {
  mobile: { src: '/banner-signup-mobile.webp', width: 296, height: 360 },
  tablet: { src: '/banner-signup-tablet.webp', width: 481, height: 415 },
  desktop: { src: '/banner-signup.webp', width: 407, height: 675 },
  alt: 'Pessoa de óculos, de perfil, trabalhando em um notebook',
}

// TODO: call the API once it has a users endpoint.
function handleSubmit({ name, email, remember }: SignUpValues) {
  console.log('sign up', { name, email, remember })
}

// TODO: start the OAuth flow.
function handleSocialLogin(provider: SocialProvider) {
  console.log('social login', provider)
}

export function SignUpPage() {
  return (
    <AuthTemplate banner={banner}>
      <SignUpForm onSubmit={handleSubmit} onSocialLogin={handleSocialLogin} />
    </AuthTemplate>
  )
}
