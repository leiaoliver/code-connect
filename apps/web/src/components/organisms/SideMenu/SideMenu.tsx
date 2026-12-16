import { Button } from '../../atoms/Button'
import { Logo } from '../../molecules/Logo'
import { NavItem } from '../../molecules/NavItem'

type SideMenuProps = { signedIn: boolean; onPublish: () => void; onSignOut: () => void }

/** Main menu: a column beside the content on desktop, a bar above it on smaller screens. */
export function SideMenu({ signedIn, onPublish, onSignOut }: SideMenuProps) {
  return (
    <header className="flex flex-col items-center gap-6 rounded-lg bg-surface px-4 py-6 lg:h-full lg:gap-20 lg:py-10">
      <Logo />
      <div className="flex w-full flex-col gap-6 lg:gap-10">
        <Button variant="outline" onClick={onPublish}>
          Publicar
        </Button>
        <nav aria-label="Principal">
          <ul className="flex flex-wrap justify-around gap-x-2 lg:flex-col lg:items-center lg:gap-10">
            <li>
              <NavItem icon="feed" label="Feed" href="/" />
            </li>
            {/* TODO: link these once their pages exist. */}
            <li>
              <NavItem icon="account-circle" label="Perfil" />
            </li>
            <li>
              <NavItem icon="info" label="Sobre nós" />
            </li>
            <li>
              {signedIn ? (
                <NavItem icon="logout" label="Sair" onClick={onSignOut} />
              ) : (
                <NavItem icon="login" label="Login" href="/login" />
              )}
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
