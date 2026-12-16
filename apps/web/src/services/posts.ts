import { api } from './api'

export type Post = {
  id: string
  title: string
  description: string
  tags: string[]
  /** Ready for `src`; null when the post has no image. */
  thumbnailUrl: string | null
  author: { id: string; name: string; username: string }
  likesCount: number
  commentsCount: number
  likedByMe: boolean
  createdAt: string
}

export type PostSort = '-createdAt' | '-likes'

type PostList = {
  items: Post[]
  meta: { page: number; limit: number; totalItems: number; totalPages: number }
}

export type PostQuery = { search?: string; tags?: string[]; sort?: PostSort; page?: number; limit?: number }

/** The API sends the thumbnail as a path of its own. */
const withImageUrl = (post: Post): Post => ({
  ...post,
  thumbnailUrl: post.thumbnailUrl && `${api.defaults.baseURL}${post.thumbnailUrl}`,
})

export async function listPosts({ search, tags, ...query }: PostQuery, signal?: AbortSignal): Promise<PostList> {
  const { data } = await api.get<PostList>('/posts', {
    params: { ...query, search: search || undefined, tag: tags },
    signal,
  })
  return { ...data, items: data.items.map(withImageUrl) }
}

export async function createPost(post: { title: string; description: string; tags: string[] }) {
  const { data } = await api.post<Post>('/posts', post)
  return withImageUrl(data)
}

export async function uploadThumbnail(postId: string, file: File) {
  const body = new FormData()
  body.append('file', file)
  const { data } = await api.put<Post>(`/posts/${postId}/thumbnail`, body, { timeout: 60_000 })
  return withImageUrl(data)
}

export async function likePost(postId: string) {
  await api.put(`/posts/${postId}/likes/me`)
}

export async function unlikePost(postId: string) {
  await api.delete(`/posts/${postId}/likes/me`)
}
