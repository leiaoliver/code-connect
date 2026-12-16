import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { api, getErrorStatus } from './api'
import { createUser, getCurrentUser, signIn, signOut } from './auth'
import { getAccessToken } from './session'

const originalAdapter = api.defaults.adapter

/** Answers every request with `data`, without touching the network. */
function respondWith(data: unknown) {
  const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => ({
    data,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  }))
  api.defaults.adapter = adapter
  return adapter
}

afterEach(() => {
  api.defaults.adapter = originalAdapter
  localStorage.clear()
  sessionStorage.clear()
})

test.each([
  { remember: true, kept: localStorage, empty: sessionStorage },
  { remember: false, kept: sessionStorage, empty: localStorage },
])('signIn stores the token (remember: $remember)', async ({ remember, kept, empty }) => {
  const adapter = respondWith({ accessToken: 'jwt', expiresIn: 3600 })
  await signIn({ email: 'ana@example.com', password: 'segredo123', remember })

  const request = adapter.mock.calls[0][0]
  expect(request).toMatchObject({ method: 'post', url: '/auth/tokens' })
  expect(JSON.parse(request.data)).toEqual({ email: 'ana@example.com', password: 'segredo123' })
  expect(kept).toHaveLength(1)
  expect(empty).toHaveLength(0)
})

test('sends the token until the user signs out', async () => {
  respondWith({ accessToken: 'jwt', expiresIn: 3600 })
  await signIn({ email: 'ana@example.com', password: 'segredo123', remember: false })

  const adapter = respondWith({ id: '1', name: 'Ana', email: 'ana@example.com' })
  await getCurrentUser()
  expect(adapter.mock.calls[0][0].headers.get('Authorization')).toBe('Bearer jwt')

  signOut()
  expect(getAccessToken()).toBeNull()
})

test('createUser posts the registration data', async () => {
  const adapter = respondWith({ id: '1', name: 'Ana', email: 'ana@example.com' })
  await createUser({ name: 'Ana', username: 'ana', email: 'ana@example.com', password: 'segredo123' })
  expect(adapter.mock.calls[0][0]).toMatchObject({ method: 'post', url: '/users' })
})

test('getErrorStatus is undefined when the API did not answer', () => {
  expect(getErrorStatus(new AxiosError('Network Error'))).toBeUndefined()
})
