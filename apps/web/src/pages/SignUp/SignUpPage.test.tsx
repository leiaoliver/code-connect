import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { SignUpPage } from './SignUpPage'

test('renders the sign-up screen', () => {
  render(<SignUpPage />, { wrapper: MemoryRouter })
  expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
})
