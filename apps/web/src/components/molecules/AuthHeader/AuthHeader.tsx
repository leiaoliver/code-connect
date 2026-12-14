import { Heading } from '../../atoms/Heading'
import { Text } from '../../atoms/Text'

type AuthHeaderProps = { title: string; subtitle: string }

/** Title and greeting at the top of the login and sign-up forms. */
export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <header className="flex flex-col gap-8">
      <Heading>{title}</Heading>
      <Text size="lg">{subtitle}</Text>
    </header>
  )
}
