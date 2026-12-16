import type { ComponentProps } from 'react'

export function Textarea(props: ComponentProps<'textarea'>) {
  return (
    <textarea
      className="w-full rounded bg-muted px-4 py-2 text-base text-surface placeholder:text-surface focus-visible:outline-2 focus-visible:outline-primary"
      {...props}
    />
  )
}
