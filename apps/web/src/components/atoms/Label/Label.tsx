import type { ComponentProps } from 'react'

export function Label(props: ComponentProps<'label'>) {
  return <label className="text-lg/normal text-offwhite" {...props} />
}
