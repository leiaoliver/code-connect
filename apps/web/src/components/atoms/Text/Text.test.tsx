import { render, screen } from '@testing-library/react'
import { Text } from './Text'

test('renders its content', () => {
  render(<Text>Boas-vindas!</Text>)
  expect(screen.getByText('Boas-vindas!')).toBeInTheDocument()
})
