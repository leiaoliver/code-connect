import type { ReactNode } from 'react'

/** Error message that screen readers announce as soon as it appears. */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded border border-offwhite px-4 py-2 text-base text-offwhite">
      {children}
    </p>
  )
}
