import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { NavItem } from './NavItem'

test('marks the link of the current page', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <NavItem icon="feed" label="Feed" href="/" />
      <NavItem icon="login" label="Login" href="/login" />
    </MemoryRouter>,
  )
  expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
  expect(screen.getByRole('link', { name: 'Login' })).not.toHaveAttribute('aria-current')
})

test('runs an action, or is disabled without one', async () => {
  const onClick = vi.fn()
  render(
    <>
      <NavItem icon="logout" label="Sair" onClick={onClick} />
      <NavItem icon="info" label="Sobre nós" />
    </>,
  )
  await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
  expect(onClick).toHaveBeenCalledOnce()
  expect(screen.getByRole('button', { name: 'Sobre nós' })).toBeDisabled()
})
