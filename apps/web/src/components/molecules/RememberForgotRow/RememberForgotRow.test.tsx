import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RememberForgotRow } from './RememberForgotRow'

test('reports checkbox changes and links to recovery', async () => {
  const onChange = vi.fn()
  render(<RememberForgotRow remember={false} onRememberChange={onChange} forgotHref="#recuperar" />)
  await userEvent.click(screen.getByRole('checkbox', { name: 'Lembrar-me' }))
  expect(onChange).toHaveBeenCalledWith(true)
  expect(screen.getByRole('link', { name: 'Esqueci a senha' })).toHaveAttribute('href', '#recuperar')
})
