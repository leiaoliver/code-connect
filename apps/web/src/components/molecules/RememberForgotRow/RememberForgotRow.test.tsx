import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { RememberForgotRow } from './RememberForgotRow'

test('reports checkbox changes and links to recovery', async () => {
  const onChange = vi.fn()
  render(<RememberForgotRow remember={false} onRememberChange={onChange} forgotHref="/recuperar-senha" />, { wrapper: MemoryRouter })
  await userEvent.click(screen.getByRole('checkbox', { name: 'Lembrar-me' }))
  expect(onChange).toHaveBeenCalledWith(true)
  expect(screen.getByRole('link', { name: 'Esqueci a senha' })).toHaveAttribute('href', '/recuperar-senha')
})
