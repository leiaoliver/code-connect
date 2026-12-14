import { render, screen } from '@testing-library/react'
import { Heading } from './Heading'

test('renders the chosen heading level', () => {
  render(<Heading as="h2">Cadastro</Heading>)
  expect(screen.getByRole('heading', { level: 2, name: 'Cadastro' })).toBeInTheDocument()
})
