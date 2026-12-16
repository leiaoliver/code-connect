import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'

const text = cva('text-offwhite', {
  variants: {
    size: { sm: 'text-base', md: 'text-lg/normal', lg: 'text-xl/normal' },
  },
  defaultVariants: { size: 'sm' },
})

type TextProps = VariantProps<typeof text> & { children: ReactNode }

export function Text({ size, children }: TextProps) {
  return <p className={text({ size })}>{children}</p>
}
