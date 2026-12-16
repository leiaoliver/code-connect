import type { Post } from '../services/posts'

/** A post for the tests, with the given changes. */
export const makePost = (changes: Partial<Post> = {}): Post => ({
  id: '1',
  title: 'Formulários acessíveis',
  description: 'Rótulos e erros.',
  tags: ['React'],
  thumbnailUrl: null,
  author: { id: 'u1', name: 'Julio Martins', username: 'julio' },
  likesCount: 2,
  commentsCount: 1,
  likedByMe: false,
  createdAt: '2026-12-16T12:00:00.000Z',
  ...changes,
})
