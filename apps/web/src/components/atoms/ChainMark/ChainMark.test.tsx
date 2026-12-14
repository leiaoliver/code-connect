import { render } from '@testing-library/react'
import { ChainMark } from './ChainMark'

test('renders as decoration', () => {
  const { container } = render(<ChainMark />)
  // decorative: there is no user-facing query for it
  expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
})
