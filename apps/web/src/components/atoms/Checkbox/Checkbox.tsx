import type { ComponentProps } from 'react'
import { Icon } from '../Icon'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & { label: string }

export function Checkbox({ label, ...props }: CheckboxProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[15px] text-muted">
      <span className="relative flex size-6 items-center justify-center">
        <input
          type="checkbox"
          className="peer absolute inset-0 cursor-pointer appearance-none rounded border-2 border-muted focus-visible:outline-2 focus-visible:outline-primary"
          {...props}
        />
        <Icon name="check" className="pointer-events-none invisible size-4 text-primary peer-checked:visible" />
      </span>
      {label}
    </label>
  )
}
