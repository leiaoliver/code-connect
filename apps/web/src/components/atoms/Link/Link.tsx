import type { ComponentProps } from 'react'

const variants = {
  underline: 'text-[15px] text-offwhite underline',
  primary: 'flex items-center gap-3 text-lg text-primary hover:underline',
}

type LinkProps = ComponentProps<'a'> & { variant?: keyof typeof variants }

export function Link({ variant = 'underline', ...props }: LinkProps) {
  return <a className={variants[variant]} {...props} />
}
