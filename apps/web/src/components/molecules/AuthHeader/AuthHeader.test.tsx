import { render, screen } from '@testing-library/react'
import { AuthHeader } from './AuthHeader'

test('renders the title as a heading and the subtitle', () => {
  render(<AuthHeader title="Cadastro" subtitle="Olá!" />)
  expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
  expect(screen.getByText('Olá!')).toBeInTheDocument()
})
