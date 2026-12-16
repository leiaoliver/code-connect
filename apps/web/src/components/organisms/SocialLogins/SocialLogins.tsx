import { Divider } from '../../atoms/Divider'
import { SocialLoginButton } from '../../molecules/SocialLoginButton'

const providers = [
  { id: 'github', label: 'Github', icon: { src: '/github.png', width: 40, height: 55 } },
  { id: 'gmail', label: 'Gmail', icon: { src: '/gmail.png', width: 33, height: 51 } },
] as const

export type SocialProvider = (typeof providers)[number]['id']

export function SocialLogins({ onSelect }: { onSelect: (provider: SocialProvider) => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="self-stretch">
        <Divider label="ou entre com outras contas" />
      </div>
      <div className="flex items-center gap-6">
        {providers.map(({ id, label, icon }) => (
          <SocialLoginButton key={id} label={label} icon={icon} onClick={() => onSelect(id)} />
        ))}
      </div>
    </div>
  )
}
