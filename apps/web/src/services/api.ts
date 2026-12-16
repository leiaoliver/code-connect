import axios from 'axios'
import { clearAccessToken, getAccessToken } from './session'

/** In development, Vite proxies `/api` to the API (see vite.config.ts). */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 10_000,
  // The API reads a list as a repeated parameter: ?tag=React&tag=CSS
  paramsSerializer: { indexes: null },
})

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

// The API refuses an expired token even where none is needed. The session is over, so drop
// the token; a read is then repeated, because a visitor may be allowed to do it.
api.interceptors.response.use(undefined, (error: unknown) => {
  if (getErrorStatus(error) === 401 && axios.isAxiosError(error) && error.config) {
    const { config } = error
    const sent = config.headers.get('Authorization')
    if (sent) {
      if (sent === `Bearer ${getAccessToken()}`) clearAccessToken()
      config.headers.delete('Authorization')
      if (config.method === 'get') return api.request(config)
    }
  }
  return Promise.reject(error)
})

/** HTTP status of a failed request; undefined when the API did not answer. */
export function getErrorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

/** The API's own explanation, in English: for telling errors apart, not for showing. */
export function getErrorDetail(error: unknown): unknown {
  return axios.isAxiosError<{ message?: unknown }>(error) ? error.response?.data?.message : undefined
}
