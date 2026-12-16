import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makePost } from '../../../test/post'
import { PostList } from './PostList'

test('shows every post and reports which one was liked', async () => {
  const onToggleLike = vi.fn()
  const posts = [makePost({ id: '1', title: 'Um' }), makePost({ id: '2', title: 'Dois' })]
  render(<PostList posts={posts} onToggleLike={onToggleLike} />)
  expect(screen.getAllByRole('article')).toHaveLength(2)
  await userEvent.click(screen.getAllByRole('button', { name: /Curtir/ })[1])
  expect(onToggleLike).toHaveBeenCalledWith(posts[1])
})
