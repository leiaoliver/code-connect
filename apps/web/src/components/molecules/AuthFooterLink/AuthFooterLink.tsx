import type { ReactNode } from 'react'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'

type AuthFooterLinkProps = { question: string; linkLabel: string; href: string; icon?: ReactNode }

/** Prompt that sends the user to the other auth screen ("Ainda não tem conta?" / "Já tem conta?"). */
export function AuthFooterLink({ question, linkLabel, href, icon }: AuthFooterLinkProps) {
  return (
    <footer className="flex flex-col items-center gap-3">
      <Text>{question}</Text>
      <Link variant="primary" href={href}>
        {linkLabel} {icon}
      </Link>
    </footer>
  )
}
