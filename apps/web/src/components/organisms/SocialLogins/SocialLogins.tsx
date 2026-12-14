import { Divider } from '../../atoms/Divider'
import { SocialLoginButton } from '../../molecules/SocialLoginButton'

const providers = [
  { id: 'github', label: 'Github', iconSrc: '/github.png' },
  { id: 'gmail', label: 'Gmail', iconSrc: '/gmail.png' },
] as const

export type SocialProvider = (typeof providers)[number]['id']

export function SocialLogins({ onSelect }: { onSelect: (provider: SocialProvider) => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="-mx-3.5 self-stretch">
        <Divider label="ou entre com outras contas" />
      </div>
      <div className="flex items-start gap-6">
        {providers.map(({ id, label, iconSrc }) => (
          <SocialLoginButton key={id} label={label} iconSrc={iconSrc} onClick={() => onSelect(id)} />
        ))}
      </div>
    </div>
  )
}
