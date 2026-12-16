import { useSyncExternalStore } from 'react'
import { getAccessToken, subscribeToSession } from '../services/session'

/** Whether there is a session; re-renders when the user signs in or out. */
export function useSignedIn() {
  return useSyncExternalStore(subscribeToSession, () => getAccessToken() !== null)
}
