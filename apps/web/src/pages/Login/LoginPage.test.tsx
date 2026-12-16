import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LoginPage } from './LoginPage'

test('renders the login screen', () => {
  render(<LoginPage />, { wrapper: MemoryRouter })
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
})
