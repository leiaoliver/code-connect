import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from './App'

test.each(['/', '/inexistente'])('%s redirects to the login', (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
})

test('navigates between login and sign-up', async () => {
  render(<App />, { wrapper: MemoryRouter })
  await userEvent.click(screen.getByRole('link', { name: 'Crie seu cadastro!' }))
  expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Faça seu login!' }))
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
})
