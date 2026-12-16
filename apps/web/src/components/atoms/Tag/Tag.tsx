import { cva } from 'class-variance-authority'
import type { ReactNode } from 'react'
import { Icon } from '../Icon'

const tag = cva('flex max-w-full items-center gap-2.5 rounded px-2 py-1 text-lg/normal text-surface', {
  variants: {
    selected: { true: 'bg-muted', false: 'bg-muted-light' },
    interactive: {
      true: 'cursor-pointer hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    },
  },
})

type TagProps = {
  children: ReactNode
  selected?: boolean
  /** Makes the tag a button that turns on and off. */
  onClick?: () => void
}

export function Tag({ children, selected = false, onClick }: TagProps) {
  const className = tag({ selected, interactive: !!onClick })
  const label = <span className="truncate">{children}</span>

  if (!onClick) return <span className={className}>{label}</span>
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={className}>
      {label}
      {selected && <Icon name="close" className="size-4 shrink-0" />}
    </button>
  )
}
