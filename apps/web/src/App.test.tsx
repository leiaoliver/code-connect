import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from './App'
import { listPosts } from './services/posts'
import { listTags } from './services/tags'

vi.mock('./services/posts')
vi.mock('./services/tags')

beforeEach(() => {
  vi.mocked(listTags).mockResolvedValue([])
  vi.mocked(listPosts).mockResolvedValue({ items: [], meta: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } })
})

test.each(['/', '/inexistente'])('%s shows the feed to visitors', async (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  expect(screen.getByRole('heading', { name: 'Feed' })).toBeInTheDocument()
  expect(await screen.findByText('Nenhum post encontrado.')).toBeInTheDocument()
})

test('navigates between feed, login and sign-up', async () => {
  render(<App />, { wrapper: MemoryRouter })
  await userEvent.click(screen.getByRole('link', { name: 'Login' }))
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Crie seu cadastro!' }))
  expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Faça seu login!' }))
  expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
})
