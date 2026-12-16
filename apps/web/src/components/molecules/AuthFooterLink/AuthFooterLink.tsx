import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { Link } from '../../atoms/Link'
import { Text } from '../../atoms/Text'

const footer = cva('flex flex-col', {
  variants: {
    layout: {
      stacked: 'items-center gap-2',
      inline: 'items-start sm:flex-row sm:items-center sm:gap-2',
    },
  },
  defaultVariants: { layout: 'stacked' },
})

type AuthFooterLinkProps = VariantProps<typeof footer> & {
  question: string
  linkLabel: string
  href: string
  icon?: ReactNode
}

/** Prompt that sends the user to the other auth screen ("Ainda não tem conta?" / "Já tem conta?"). */
export function AuthFooterLink({ question, linkLabel, href, icon, layout }: AuthFooterLinkProps) {
  return (
    <footer className={footer({ layout })}>
      <Text size={layout === 'inline' ? 'md' : 'sm'}>{question}</Text>
      <Link variant="primary" href={href}>
        {linkLabel} {icon}
      </Link>
    </footer>
  )
}
