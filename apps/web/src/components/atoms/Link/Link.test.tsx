import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Link } from './Link'

test('points to its destination', () => {
  render(<Link href="/cadastro">Cadastro</Link>, { wrapper: MemoryRouter })
  expect(screen.getByRole('link', { name: 'Cadastro' })).toHaveAttribute('href', '/cadastro')
})
