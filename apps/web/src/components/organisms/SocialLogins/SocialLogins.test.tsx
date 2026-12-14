import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialLogins } from './SocialLogins'

test('reports the chosen provider', async () => {
  const onSelect = vi.fn()
  render(<SocialLogins onSelect={onSelect} />)
  await userEvent.click(screen.getByRole('button', { name: 'Gmail' }))
  expect(onSelect).toHaveBeenCalledWith('gmail')
})
