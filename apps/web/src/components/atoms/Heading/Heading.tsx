import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'

const heading = cva('wrap-break-word font-semibold', {
  variants: {
    size: {
      md: 'text-lg/normal text-muted-light',
      lg: 'text-2xl/normal text-offwhite lg:text-3xl/normal',
    },
  },
  defaultVariants: { size: 'lg' },
})

type HeadingProps = VariantProps<typeof heading> & { as?: 'h1' | 'h2'; children: ReactNode }

export function Heading({ as: Tag = 'h1', size, children }: HeadingProps) {
  return <Tag className={heading({ size })}>{children}</Tag>
}
