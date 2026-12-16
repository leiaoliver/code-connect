import { render, screen } from '@testing-library/react'
import { Logo } from './Logo'

test('exposes the brand name', () => {
  render(<Logo />)
  expect(screen.getByRole('img', { name: 'code connect' })).toBeInTheDocument()
})

test('can be decorative', () => {
  render(<Logo decorative />)
  expect(screen.getByRole('presentation')).toBeInTheDocument()
})
