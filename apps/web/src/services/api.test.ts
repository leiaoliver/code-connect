import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { api, getErrorStatus } from './api'
import { clearAccessToken, getAccessToken, saveAccessToken } from './session'

const originalAdapter = api.defaults.adapter

/** Like the API: refuses any token, and answers requests without one. */
const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => {
  const response = { data: 'ok', status: 200, statusText: '', headers: {}, config } as AxiosResponse
  if (!config.headers.get('Authorization')) return response
  throw new AxiosError('failed', undefined, config, undefined, { ...response, status: 401 })
})

beforeEach(() => {
  adapter.mockClear()
  api.defaults.adapter = adapter
  saveAccessToken('expired', true)
})
afterEach(() => {
  api.defaults.adapter = originalAdapter
  clearAccessToken()
})

test('repeats a read as a visitor when the token has expired', async () => {
  await expect(api.get('/posts')).resolves.toMatchObject({ data: 'ok' })
  expect(adapter).toHaveBeenCalledTimes(2)
  expect(getAccessToken()).toBeNull()
})

test('ends the session but does not repeat a write', async () => {
  const error = await api.post('/posts').catch((error: unknown) => error)
  expect(getErrorStatus(error)).toBe(401)
  expect(adapter).toHaveBeenCalledOnce()
  expect(getAccessToken()).toBeNull()
})

test('sends a list as a repeated parameter', () => {
  expect(api.getUri({ url: '/posts', params: { tag: ['React', 'CSS'] } })).toBe('/api/posts?tag=React&tag=CSS')
})
