import { render, screen } from '@testing-library/react'
import { LoginPage } from './LoginPage'

test('renders the login screen', () => {
  render(<LoginPage />)
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
})
