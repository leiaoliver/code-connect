import type { ReactNode } from 'react'

type HeadingProps = { as?: 'h1' | 'h2'; children: ReactNode }

export function Heading({ as: Tag = 'h1', children }: HeadingProps) {
  return <Tag className="text-2xl/normal lg:text-3xl/normal font-semibold text-offwhite">{children}</Tag>
}
