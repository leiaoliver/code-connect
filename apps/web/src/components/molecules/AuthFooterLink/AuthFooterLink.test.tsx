import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AuthFooterLink } from './AuthFooterLink'

test('renders the question and a link to the other screen', () => {
  render(<AuthFooterLink question="Já tem conta?" linkLabel="Faça seu login!" href="/login" />, { wrapper: MemoryRouter })
  expect(screen.getByText('Já tem conta?')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute('href', '/login')
})

test('renders the same content in the inline layout', () => {
  render(<AuthFooterLink layout="inline" question="Já tem conta?" linkLabel="Faça seu login!" href="/login" />, {
    wrapper: MemoryRouter,
  })
  expect(screen.getByText('Já tem conta?')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute('href', '/login')
})
