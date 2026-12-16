import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { SignUpForm } from './SignUpForm'

function setup() {
  const onSubmit = vi.fn()
  const onSocialLogin = vi.fn()
  render(<SignUpForm onSubmit={onSubmit} onSocialLogin={onSocialLogin} />, { wrapper: MemoryRouter })
  return { onSubmit, onSocialLogin }
}

test('submits the typed data', async () => {
  const { onSubmit } = setup()
  await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
  await userEvent.type(screen.getByLabelText('Nome de usuário'), 'ana_silva')
  await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('checkbox', { name: 'Lembrar-me' }))
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  expect(onSubmit).toHaveBeenCalledWith({
    name: 'Ana Silva',
    username: 'ana_silva',
    email: 'ana@example.com',
    password: 'segredo123',
    remember: true,
  })
})

test('does not submit empty fields', async () => {
  const { onSubmit } = setup()
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  expect(onSubmit).not.toHaveBeenCalled()
})

test('does not submit an invalid email', async () => {
  const { onSubmit } = setup()
  await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
  await userEvent.type(screen.getByLabelText('Nome de usuário'), 'ana_silva')
  await userEvent.type(screen.getByLabelText('Email'), 'ana')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  expect(onSubmit).not.toHaveBeenCalled()
})

test('does not submit a username with spaces or accents', async () => {
  const { onSubmit } = setup()
  await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
  await userEvent.type(screen.getByLabelText('Nome de usuário'), 'aná silva')
  await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  expect(onSubmit).not.toHaveBeenCalled()
})

test('starts a social login', async () => {
  const { onSocialLogin } = setup()
  await userEvent.click(screen.getByRole('button', { name: 'Github' }))
  expect(onSocialLogin).toHaveBeenCalledWith('github')
})

test('shows the error and ignores submits while one is pending', async () => {
  const onSubmit = vi.fn()
  render(<SignUpForm onSubmit={onSubmit} onSocialLogin={vi.fn()} error="Falhou" pending />, { wrapper: MemoryRouter })
  expect(screen.getByRole('alert')).toHaveTextContent('Falhou')
  await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
  await userEvent.type(screen.getByLabelText('Nome de usuário'), 'ana_silva')
  await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
  expect(onSubmit).not.toHaveBeenCalled()
})

// jsdom does not apply minLength to controlled inputs, so this checks the attribute.
test('asks for a password with the length that the API accepts', () => {
  setup()
  expect(screen.getByLabelText('Senha')).toHaveAttribute('minlength', '8')
  expect(screen.getByLabelText('Senha')).toHaveAttribute('maxlength', '128')
})
