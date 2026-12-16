import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SocialLoginButton } from './SocialLoginButton'

test('fires onClick', async () => {
  const onClick = vi.fn()
  render(<SocialLoginButton label="Github" icon={{ src: '/github.png', width: 40, height: 55 }} onClick={onClick} />)
  await userEvent.click(screen.getByRole('button', { name: 'Github' }))
  expect(onClick).toHaveBeenCalledOnce()
})
