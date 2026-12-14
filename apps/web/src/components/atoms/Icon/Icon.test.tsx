import { render } from '@testing-library/react'
import { Icon } from './Icon'

test('renders a decorative icon hidden from assistive technology', () => {
  const { container } = render(<Icon name="clipboard" />)
  // decorative: there is no user-facing query for it
  expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
})
