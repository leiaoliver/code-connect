import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makePost } from '../../../test/post'
import { PostCard } from './PostCard'

test('shows the post and reports a like', async () => {
  const onToggleLike = vi.fn()
  const post = makePost()
  render(<PostCard post={post} onToggleLike={onToggleLike} />)

  expect(screen.getByRole('heading', { name: 'Formulários acessíveis' })).toBeInTheDocument()
  expect(screen.getByText('React')).toBeInTheDocument()
  expect(screen.getByText('@julio')).toBeInTheDocument()
  expect(screen.getByText('1 comentário')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Curtir, 2 curtidas', pressed: false }))
  expect(onToggleLike).toHaveBeenCalledWith(post)
})

test('shows that the user likes it', () => {
  render(<PostCard post={makePost({ likedByMe: true, likesCount: 1 })} onToggleLike={vi.fn()} />)
  expect(screen.getByRole('button', { name: 'Curtir, 1 curtida', pressed: true })).toBeInTheDocument()
})
