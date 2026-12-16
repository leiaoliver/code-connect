import type { ComponentProps } from 'react'
import { Link as RouterLink } from 'react-router'

const variants = {
  underline: 'text-base text-offwhite underline',
  primary: 'flex min-h-9 items-center gap-3 text-lg/normal text-primary hover:underline',
}

type LinkProps = Omit<ComponentProps<typeof RouterLink>, 'to'> & { href: string; variant?: keyof typeof variants }

export function Link({ variant = 'underline', href, ...props }: LinkProps) {
  return <RouterLink to={href} className={variants[variant]} {...props} />
}
