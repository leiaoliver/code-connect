import type { InternalAxiosRequestConfig } from 'axios'
import { api } from './api'
import { createPost, likePost, listPosts, unlikePost, uploadThumbnail } from './posts'
import { listTags } from './tags'

const originalAdapter = api.defaults.adapter
const post = { id: '1', thumbnailUrl: '/posts/1/thumbnail?v=a.png' }

function respondWith(data: unknown) {
  const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  }))
  api.defaults.adapter = adapter
  return () => adapter.mock.calls[0][0]
}

afterEach(() => {
  api.defaults.adapter = originalAdapter
})

test('listPosts sends the filters and completes the image address', async () => {
  const request = respondWith({ items: [post, { id: '2', thumbnailUrl: null }], meta: {} })
  const { items } = await listPosts({ search: '', tags: ['React'], sort: '-likes', page: 2 })
  expect(api.getUri(request())).toBe('/api/posts?sort=-likes&page=2&tag=React')
  expect(items.map((item) => item.thumbnailUrl)).toEqual(['/api/posts/1/thumbnail?v=a.png', null])
})

test('createPost and uploadThumbnail send the post and then its image', async () => {
  let request = respondWith(post)
  await createPost({ title: 'Olá', description: 'Mundo', tags: [] })
  expect(request()).toMatchObject({ method: 'post', url: '/posts' })

  request = respondWith(post)
  const file = new File(['png'], 'a.png')
  await uploadThumbnail('1', file)
  expect(request()).toMatchObject({ method: 'put', url: '/posts/1/thumbnail' })
  expect((request().data as FormData).get('file')).toBeInstanceOf(File)
})

test('likes and unlikes as the signed-in user', async () => {
  let request = respondWith('')
  await likePost('1')
  expect(request()).toMatchObject({ method: 'put', url: '/posts/1/likes/me' })
  request = respondWith('')
  await unlikePost('1')
  expect(request()).toMatchObject({ method: 'delete', url: '/posts/1/likes/me' })
})

test('listTags asks for the given number', async () => {
  const request = respondWith([])
  await listTags(8)
  expect(api.getUri(request())).toBe('/api/tags?limit=8')
})
