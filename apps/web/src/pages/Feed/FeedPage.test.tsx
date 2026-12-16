import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AxiosError, type AxiosResponse } from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router'
import { createPost, likePost, listPosts, unlikePost, uploadThumbnail, type Post } from '../../services/posts'
import { clearAccessToken, saveAccessToken } from '../../services/session'
import { listTags } from '../../services/tags'
import { makePost } from '../../test/post'
import { FeedPage } from './FeedPage'

vi.mock('../../services/posts')
vi.mock('../../services/tags')

const pageOf = (items: Post[], page = 1, totalPages = 1) => ({
  items,
  meta: { page, limit: 10, totalItems: items.length, totalPages },
})
const httpError = (status: number) =>
  new AxiosError('failed', undefined, undefined, undefined, { status } as AxiosResponse)

async function setup(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<FeedPage />} />
        <Route path="/login" element={<p>Tela de login</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await waitFor(() => expect(screen.getByRole('region', { name: 'Resultados' })).toHaveAttribute('aria-busy', 'false'))
}

const lastQuery = () => vi.mocked(listPosts).mock.lastCall?.[0]
const likeButton = () => screen.getByRole('button', { name: /^Curtir/ })

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(listTags).mockResolvedValue([{ name: 'React', postsCount: 3 }])
  vi.mocked(listPosts).mockResolvedValue(pageOf([makePost()]))
})
afterEach(() => act(clearAccessToken))

test('shows the feed to visitors, who must sign in to like', async () => {
  await setup()
  expect(screen.getByRole('article')).toBeInTheDocument()
  await userEvent.click(likeButton())
  expect(screen.getByText('Tela de login')).toBeInTheDocument()
  expect(likePost).not.toHaveBeenCalled()
})

test('asks visitors to sign in before publishing', async () => {
  await setup()
  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
  expect(screen.getByText('Tela de login')).toBeInTheDocument()
})

test('signing out keeps the feed and offers the login', async () => {
  saveAccessToken('jwt', false)
  await setup()
  await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
  expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
  expect(screen.getByRole('article')).toBeInTheDocument()
  await waitFor(() => expect(listPosts).toHaveBeenCalledTimes(2))
})

test('likes and unlikes', async () => {
  saveAccessToken('jwt', false)
  await setup()
  await userEvent.click(likeButton())
  expect(likePost).toHaveBeenCalledWith('1')
  expect(likeButton()).toHaveAccessibleName('Curtir, 3 curtidas')
  await userEvent.click(likeButton())
  expect(unlikePost).toHaveBeenCalledWith('1')
  expect(likeButton()).toHaveAccessibleName('Curtir, 2 curtidas')
})

test('takes the like back when the API fails', async () => {
  saveAccessToken('jwt', false)
  vi.mocked(likePost).mockRejectedValue(httpError(500))
  await setup()
  await userEvent.click(likeButton())
  expect(await screen.findByRole('alert')).toHaveTextContent('curtida')
  expect(likeButton()).toHaveAccessibleName('Curtir, 2 curtidas')
})

test('searches once the typing pauses, and filters by tag and order', async () => {
  await setup()
  await userEvent.type(screen.getByRole('searchbox'), 'acess')
  await waitFor(() => expect(lastQuery()).toMatchObject({ search: 'acess' }))
  expect(listPosts).toHaveBeenCalledTimes(2)

  await userEvent.click(screen.getByRole('button', { name: 'React' }))
  await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
  expect(lastQuery()).toMatchObject({ search: 'acess', tags: ['React'], sort: '-likes', page: 1 })

  await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
  expect(lastQuery()).toMatchObject({ search: '', tags: [], sort: '-likes' })
  expect(screen.getByRole('searchbox')).toHaveValue('')
})

test('starts from the filters in the address, and the Feed link resets them', async () => {
  await setup('/?busca=css&tag=React&ordem=populares')
  expect(lastQuery()).toMatchObject({ search: 'css', tags: ['React'], sort: '-likes' })
  await userEvent.click(screen.getByRole('link', { name: 'Feed' }))
  expect(screen.getByRole('searchbox')).toHaveValue('')
  expect(lastQuery()).toMatchObject({ search: '', tags: [], sort: '-createdAt' })
})

test('loads more posts without repeating any', async () => {
  vi.mocked(listPosts)
    .mockResolvedValueOnce(pageOf([makePost()], 1, 2))
    .mockResolvedValueOnce(pageOf([makePost(), makePost({ id: '2' })], 2, 2))
  await setup()
  await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }))
  await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2))
  expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument()
})

test('says when nothing matches, and when the API fails', async () => {
  vi.mocked(listPosts).mockRejectedValueOnce(httpError(500)).mockResolvedValueOnce(pageOf([]))
  await setup()
  expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar')
  await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
  expect(await screen.findByText('Nenhum post encontrado.')).toBeInTheDocument()
})

describe('publishing', () => {
  const file = new File(['png'], 'a.png', { type: 'image/png' })

  async function publish() {
    saveAccessToken('jwt', false)
    await setup()
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    const dialog = screen.getByRole('dialog')
    await userEvent.type(screen.getByLabelText('Título'), 'Novo')
    await userEvent.type(screen.getByLabelText('Descrição'), 'Texto')
    await userEvent.upload(screen.getByLabelText(/^Imagem/), file)
    await userEvent.click(dialog.querySelector<HTMLButtonElement>('button[type=submit]')!)
  }

  test('creates the post, sends the image and reloads the feed', async () => {
    vi.mocked(createPost).mockResolvedValue(makePost({ id: '9' }))
    vi.mocked(uploadThumbnail).mockResolvedValue(makePost({ id: '9' }))
    await publish()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(createPost).toHaveBeenCalledWith({ title: 'Novo', description: 'Texto', tags: [] })
    expect(uploadThumbnail).toHaveBeenCalledWith('9', file)
    await waitFor(() => expect(listPosts).toHaveBeenCalledTimes(2))
  })

  test('says when only the image failed', async () => {
    vi.mocked(createPost).mockResolvedValue(makePost({ id: '9' }))
    vi.mocked(uploadThumbnail).mockRejectedValue(httpError(500))
    await publish()
    expect(await screen.findByRole('alert')).toHaveTextContent('publicado, mas')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('keeps the form open when the post fails', async () => {
    vi.mocked(createPost).mockRejectedValue(httpError(500))
    await publish()
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível publicar')
    expect(screen.getByLabelText('Título')).toHaveValue('Novo')
  })
})
