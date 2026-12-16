import type { ReactNode } from 'react'

const sizes = { sm: 'text-base', md: 'text-lg/normal', lg: 'text-xl/normal' }

type TextProps = { size?: keyof typeof sizes; children: ReactNode }

export function Text({ size = 'sm', children }: TextProps) {
  return <p className={`${sizes[size]} text-offwhite`}>{children}</p>
}
