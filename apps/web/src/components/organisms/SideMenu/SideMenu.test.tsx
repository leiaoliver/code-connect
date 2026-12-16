import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { SideMenu } from './SideMenu'

function setup(signedIn: boolean) {
  const onPublish = vi.fn()
  const onSignOut = vi.fn()
  render(<SideMenu signedIn={signedIn} onPublish={onPublish} onSignOut={onSignOut} />, { wrapper: MemoryRouter })
  return { onPublish, onSignOut }
}

test('offers the login to visitors', () => {
  setup(false)
  expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
  expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
})

test('lets a signed-in user publish and sign out', async () => {
  const { onPublish, onSignOut } = setup(true)
  expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
  expect(onPublish).toHaveBeenCalledOnce()
  await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
  expect(onSignOut).toHaveBeenCalledOnce()
})
