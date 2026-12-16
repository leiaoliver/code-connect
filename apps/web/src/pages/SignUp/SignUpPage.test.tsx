import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type AxiosResponse } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router'
import { createUser, signIn } from '../../services/auth'
import { SignUpPage } from './SignUpPage'

vi.mock('../../services/auth')

const user = { id: '1', name: 'Ana Silva', username: 'ana_silva', email: 'ana@example.com' }

async function submitSignUp() {
  render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <Routes>
        <Route path="/cadastro" element={<SignUpPage />} />
        <Route path="/login" element={<p>Tela de login</p>} />
        <Route path="/" element={<p>Início</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await userEvent.type(screen.getByLabelText('Nome'), 'Ana Silva')
  await userEvent.type(screen.getByLabelText('Nome de usuário'), 'ana_silva')
  await userEvent.type(screen.getByLabelText('Email'), 'ana@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
}

beforeEach(() => {
  vi.mocked(createUser).mockReset()
  vi.mocked(signIn).mockReset()
})

test('registers, signs in and goes to the home page', async () => {
  vi.mocked(createUser).mockResolvedValue(user)
  vi.mocked(signIn).mockResolvedValue()
  await submitSignUp()
  expect(await screen.findByText('Início')).toBeInTheDocument()
  expect(createUser).toHaveBeenCalledWith({ name: 'Ana Silva', username: 'ana_silva', email: 'ana@example.com', password: 'segredo123' })
  expect(signIn).toHaveBeenCalledWith({ email: 'ana@example.com', password: 'segredo123', remember: false })
})

test.each([
  ['Email already registered', 'Este email já está cadastrado.'],
  ['Username already taken', 'Este nome de usuário já está em uso.'],
])('explains a conflict (%s)', async (message, explanation) => {
  const response = { status: 409, data: { message } } as AxiosResponse
  vi.mocked(createUser).mockRejectedValue(new AxiosError('failed', undefined, undefined, undefined, response))
  await submitSignUp()
  expect(await screen.findByRole('alert')).toHaveTextContent(explanation)
  expect(signIn).not.toHaveBeenCalled()
})

test('goes to the login when only the sign-in fails', async () => {
  vi.mocked(createUser).mockResolvedValue(user)
  vi.mocked(signIn).mockRejectedValue(new AxiosError('failed'))
  await submitSignUp()
  expect(await screen.findByText('Tela de login')).toBeInTheDocument()
})
