import { render, screen } from '@testing-library/react'
import { Link } from './Link'

test('points to its destination', () => {
  render(<Link href="/cadastro">Cadastro</Link>)
  expect(screen.getByRole('link', { name: 'Cadastro' })).toHaveAttribute('href', '/cadastro')
})
