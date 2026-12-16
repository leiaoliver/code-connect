import { api } from './api'

export type Tag = { name: string; postsCount: number }

/** Most used first. */
export async function listTags(limit: number, signal?: AbortSignal) {
  const { data } = await api.get<Tag[]>('/tags', { params: { limit }, signal })
  return data
}
