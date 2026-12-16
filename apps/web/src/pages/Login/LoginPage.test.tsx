import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type AxiosResponse } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router'
import { signIn } from '../../services/auth'
import { LoginPage } from './LoginPage'

vi.mock('../../services/auth')

async function submitLogin() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Início</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await userEvent.type(screen.getByLabelText('Email ou usuário'), 'ana@example.com')
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123')
  await userEvent.click(screen.getByRole('button', { name: 'Login' }))
}

test('signs in and goes to the home page', async () => {
  vi.mocked(signIn).mockResolvedValue()
  await submitLogin()
  expect(await screen.findByText('Início')).toBeInTheDocument()
  expect(signIn).toHaveBeenCalledWith({ email: 'ana@example.com', password: 'segredo123', remember: false })
})

test.each([
  [400, 'Digite o email cadastrado'],
  [401, 'Email ou senha incorretos.'],
  [undefined, 'Não foi possível entrar.'],
])('explains a failed sign-in (status %s)', async (status, message) => {
  const response = status ? ({ status } as AxiosResponse) : undefined
  vi.mocked(signIn).mockRejectedValue(new AxiosError('failed', undefined, undefined, undefined, response))
  await submitLogin()
  expect(await screen.findByRole('alert')).toHaveTextContent(message)
})
