import type { ComponentProps, ReactNode } from 'react'

type ButtonProps = ComponentProps<'button'> & { icon?: ReactNode }

export function Button({ icon, children, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-lg/normal font-semibold text-on-primary hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      {...props}
    >
      {children}
      {icon}
    </button>
  )
}
