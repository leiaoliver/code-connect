import { render, screen } from '@testing-library/react'
import { ChainMark } from './ChainMark'

test('renders as decoration', () => {
  render(<ChainMark />)
  expect(screen.getByRole('presentation')).toHaveAttribute('src', '/chain-mark.svg')
})
