import { render, screen } from '@testing-library/react'
import { AuthFooterLink } from './AuthFooterLink'

test('renders the question and a link to the other screen', () => {
  render(<AuthFooterLink question="Já tem conta?" linkLabel="Faça seu login!" href="/login" />)
  expect(screen.getByText('Já tem conta?')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute('href', '/login')
})
