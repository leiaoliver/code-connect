import { Checkbox } from '../../atoms/Checkbox'
import { Link } from '../../atoms/Link'

type RememberForgotRowProps = {
  remember: boolean
  onRememberChange: (remember: boolean) => void
  forgotHref: string
}

export function RememberForgotRow({ remember, onRememberChange, forgotHref }: RememberForgotRowProps) {
  return (
    <div className="flex items-center justify-between">
      <Checkbox label="Lembrar-me" checked={remember} onChange={(e) => onRememberChange(e.target.checked)} />
      <Link href={forgotHref}>Esqueci a senha</Link>
    </div>
  )
}
