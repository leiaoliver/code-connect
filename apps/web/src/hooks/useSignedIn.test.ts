import { act, renderHook } from '@testing-library/react'
import { clearAccessToken, saveAccessToken } from '../services/session'
import { useSignedIn } from './useSignedIn'

test('follows the session', () => {
  const { result } = renderHook(useSignedIn)
  expect(result.current).toBe(false)
  act(() => saveAccessToken('jwt', false))
  expect(result.current).toBe(true)
  act(clearAccessToken)
  expect(result.current).toBe(false)
})
