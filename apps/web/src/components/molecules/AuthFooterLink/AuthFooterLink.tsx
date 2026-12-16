import type { ReactNode } from 'react'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'

const layouts = {
  stacked: { className: 'flex flex-col items-center gap-2', textSize: 'sm' },
  inline: { className: 'flex flex-col items-start sm:flex-row sm:items-center sm:gap-2', textSize: 'md' },
} as const

type AuthFooterLinkProps = {
  question: string
  linkLabel: string
  href: string
  icon?: ReactNode
  layout?: keyof typeof layouts
}

/** Prompt that sends the user to the other auth screen ("Ainda não tem conta?" / "Já tem conta?"). */
export function AuthFooterLink({ question, linkLabel, href, icon, layout = 'stacked' }: AuthFooterLinkProps) {
  const { className, textSize } = layouts[layout]
  return (
    <footer className={className}>
      <Text size={textSize}>{question}</Text>
      <Link variant="primary" href={href}>
        {linkLabel} {icon}
      </Link>
    </footer>
  )
}
