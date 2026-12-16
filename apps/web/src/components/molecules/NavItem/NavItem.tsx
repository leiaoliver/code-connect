import { cva } from 'class-variance-authority'
import { NavLink } from 'react-router'
import { Icon, type IconName } from '../../atoms/Icon'

type NavItemProps = {
  icon: IconName
  label: string
  /** Where it leads. */
  href?: string
  /** What it does, when it is not a link. */
  onClick?: () => void
}

const navItem = cva('flex flex-col items-center gap-2 rounded px-1 py-2 text-base sm:px-4 lg:text-xl/normal', {
  variants: {
    /** It leads to the page on screen. */
    current: { true: 'text-white', false: 'text-muted' },
    interactive: {
      true: 'cursor-pointer hover:text-offwhite focus-visible:outline-2 focus-visible:outline-primary',
    },
  },
  defaultVariants: { current: false },
})

/** Item of the main menu. With neither `href` nor `onClick` it is disabled. */
export function NavItem({ icon, label, href, onClick }: NavItemProps) {
  const content = (
    <>
      <Icon name={icon} className="size-6 lg:size-8" />
      {label}
    </>
  )
  if (href) {
    return (
      <NavLink to={href} end className={({ isActive }) => navItem({ current: isActive, interactive: true })}>
        {content}
      </NavLink>
    )
  }
  return (
    <button type="button" onClick={onClick} disabled={!onClick} className={navItem({ interactive: !!onClick })}>
      {content}
    </button>
  )
}
