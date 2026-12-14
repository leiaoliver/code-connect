import type { ReactNode } from 'react'

const sizes = { sm: 'text-[15px]', lg: 'text-[22px]' }

type TextProps = { size?: keyof typeof sizes; children: ReactNode }

export function Text({ size = 'sm', children }: TextProps) {
  return <p className={`${sizes[size]} text-offwhite`}>{children}</p>
}
