import { render, screen } from '@testing-library/react'
import { Divider } from './Divider'

test('renders its label', () => {
  render(<Divider label="ou" />)
  expect(screen.getByText('ou')).toBeInTheDocument()
})
