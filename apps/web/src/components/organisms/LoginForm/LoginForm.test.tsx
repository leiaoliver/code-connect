import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { LoginForm } from './LoginForm'

test('submits the typed credentials', async () => {
  const onSubmit = vi.fn()
  render(<LoginForm onSubmit={onSubmit} onSocialLogin={vi.fn()} />, { wrapper: MemoryRouter })
  await userEvent.type(screen.getByLabelText('Email ou usuário'), 'ana')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
  await userEvent.click(screen.getByRole('checkbox', { name: 'Lembrar-me' }))
  await userEvent.click(screen.getByRole('button', { name: 'Login' }))
  expect(onSubmit).toHaveBeenCalledWith({ identifier: 'ana', password: 'segredo', remember: true })
})

test('does not submit empty fields', async () => {
  const onSubmit = vi.fn()
  render(<LoginForm onSubmit={onSubmit} onSocialLogin={vi.fn()} />, { wrapper: MemoryRouter })
  await userEvent.click(screen.getByRole('button', { name: 'Login' }))
  expect(onSubmit).not.toHaveBeenCalled()
})

test('starts a social login', async () => {
  const onSocialLogin = vi.fn()
  render(<LoginForm onSubmit={vi.fn()} onSocialLogin={onSocialLogin} />, { wrapper: MemoryRouter })
  await userEvent.click(screen.getByRole('button', { name: 'Github' }))
  expect(onSocialLogin).toHaveBeenCalledWith('github')
})

test('shows the error and ignores submits while one is pending', async () => {
  const onSubmit = vi.fn()
  render(<LoginForm onSubmit={onSubmit} onSocialLogin={vi.fn()} error="Falhou" pending />, { wrapper: MemoryRouter })
  expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
  await userEvent.type(screen.getByLabelText('Email ou usuário'), 'ana')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: 'Login' }))
  expect(onSubmit).not.toHaveBeenCalled()
})
