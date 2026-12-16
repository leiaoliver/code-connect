import { api } from './api'
import { clearAccessToken, saveAccessToken } from './session'

export type User = { id: string; name: string; username: string; email: string }

type Credentials = { email: string; password: string }
type TokenResponse = { accessToken: string; expiresIn: number }

export async function signIn({ email, password, remember }: Credentials & { remember: boolean }) {
  // A leftover token must not go along with the new credentials.
  clearAccessToken()
  const { data } = await api.post<TokenResponse>('/auth/tokens', { email, password })
  saveAccessToken(data.accessToken, remember)
}

export async function createUser({ name, username, email, password }: Credentials & { name: string; username: string }) {
  const { data } = await api.post<User>('/users', { name, username, email, password })
  return data
}

export async function getCurrentUser(signal?: AbortSignal) {
  const { data } = await api.get<User>('/users/me', { signal })
  return data
}

export function signOut() {
  clearAccessToken()
}
