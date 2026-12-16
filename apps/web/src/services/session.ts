const key = 'code-connect.access-token'

const listeners = new Set<() => void>()

export function getAccessToken() {
  return sessionStorage.getItem(key) ?? localStorage.getItem(key)
}

/** With `remember`, the token outlives the browser session; otherwise it goes away with the tab. */
export function saveAccessToken(token: string, remember: boolean) {
  removeToken()
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(key, token)
  notify()
}

export function clearAccessToken() {
  removeToken()
  notify()
}

/** Calls `listener` when the user signs in or out, in this tab or in another. Returns how to stop. */
export function subscribeToSession(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function removeToken() {
  sessionStorage.removeItem(key)
  localStorage.removeItem(key)
}

function notify() {
  for (const listener of listeners) listener()
}
