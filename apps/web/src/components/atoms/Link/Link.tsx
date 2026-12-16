import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { Link as RouterLink } from 'react-router'

const link = cva('', {
  variants: {
    variant: {
      underline: 'text-base text-offwhite underline',
      primary: 'flex min-h-9 items-center gap-3 text-lg/normal text-primary hover:underline',
    },
  },
  defaultVariants: { variant: 'underline' },
})

type LinkProps = Omit<ComponentProps<typeof RouterLink>, 'to'> & VariantProps<typeof link> & { href: string }

export function Link({ variant, href, ...props }: LinkProps) {
  return <RouterLink to={href} className={link({ variant })} {...props} />
}
