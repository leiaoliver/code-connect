import type { ReactNode } from 'react'

type AppTemplateProps = {
  /** Page title. Only screen readers get it: the design has no visible one. */
  title: string
  menu: ReactNode
  children: ReactNode
}

/** Layout of the screens with the main menu: the menu beside the content, or above it on smaller screens. */
export function AppTemplate({ title, menu, children }: AppTemplateProps) {
  return (
    <div className="min-h-svh bg-bg px-4 py-6 font-sans lg:py-14">
      <div className="mx-auto flex max-w-300 flex-col gap-6 lg:flex-row">
        <div className="lg:w-44 lg:shrink-0">{menu}</div>
        <main className="min-w-0 flex-1">
          <h1 className="sr-only">{title}</h1>
          {children}
        </main>
      </div>
    </div>
  )
}
