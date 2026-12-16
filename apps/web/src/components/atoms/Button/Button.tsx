import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'

const button = cva(
  'flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 hover:brightness-90 aria-disabled:cursor-progress aria-disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
  {
    variants: {
      variant: {
        filled: 'bg-primary text-lg/normal font-semibold text-on-primary',
        outline: 'border border-primary text-xl/normal text-primary',
      },
    },
    defaultVariants: { variant: 'filled' },
  },
)

type ButtonProps = ComponentProps<'button'> & VariantProps<typeof button> & { icon?: ReactNode }

export function Button({ icon, children, variant, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} className={button({ variant })} {...props}>
      {children}
      {icon}
    </button>
  )
}
