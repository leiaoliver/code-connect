import type { ComponentProps } from 'react'

export function Input(props: ComponentProps<'input'>) {
  return (
    <input
      className="w-full rounded bg-muted px-4 py-2 text-[15px] text-surface placeholder:text-surface focus-visible:outline-2 focus-visible:outline-primary"
      {...props}
    />
  )
}
