import { useEffect, useRef, useState } from 'react'
import { likePost, listPosts, unlikePost, type Post, type PostSort } from '../../services/posts'

type Filters = { search: string; tags: string[]; sort: PostSort }

type Feed = { posts: Post[]; page: number; totalPages: number }

const pageSize = 10

/** The posts that match the filters, loaded page by page. */
export function useFeed({ search, tags, sort }: Filters, signedIn: boolean) {
  const [feed, setFeed] = useState<Feed>()
  const [answered, setAnswered] = useState<{ key: string; failed: boolean }>()
  const [loadingMore, setLoadingMore] = useState(false)
  const [version, setVersion] = useState(0)
  const request = useRef<AbortController>(null)
  const likesInProgress = useRef(new Set<string>())
  // Everything that asks for a new list. `signedIn`: what the user likes changes with the session.
  const key = JSON.stringify([search, tags, sort, signedIn, version])
  const loading = loadingMore || answered?.key !== key
  const status = loading ? 'loading' : answered.failed ? 'failed' : 'ready'

  function load(page: number, controller: AbortController) {
    request.current = controller
    return listPosts({ search, tags, sort, page, limit: pageSize }, controller.signal)
      .then(({ items, meta }) => {
        if (controller.signal.aborted) return
        setFeed((current) => {
          const previous = page > 1 && current ? current.posts : []
          // A post published meanwhile pushes others to the next page, where they would come again.
          const known = new Set(previous.map((post) => post.id))
          const posts = [...previous, ...items.filter((post) => !known.has(post.id))]
          return { posts, page, totalPages: meta.totalPages }
        })
        setAnswered({ key, failed: false })
      })
      .catch(() => {
        if (!controller.signal.aborted) setAnswered({ key, failed: true })
      })
  }

  useEffect(() => {
    void load(1, new AbortController())
    return () => request.current?.abort()
    // `key` stands for everything that load() reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  function setLiked(postId: string, liked: boolean) {
    setFeed(
      (current) =>
        current && {
          ...current,
          posts: current.posts.map((post) =>
            post.id === postId && post.likedByMe !== liked
              ? { ...post, likedByMe: liked, likesCount: post.likesCount + (liked ? 1 : -1) }
              : post,
          ),
        },
    )
  }

  /** Shows the change at once and takes it back if the API refuses; then it also rejects. */
  async function toggleLike({ id, likedByMe }: Post) {
    if (likesInProgress.current.has(id)) return
    likesInProgress.current.add(id)
    setLiked(id, !likedByMe)
    try {
      await (likedByMe ? unlikePost(id) : likePost(id))
    } catch (error) {
      setLiked(id, likedByMe)
      throw error
    } finally {
      likesInProgress.current.delete(id)
    }
  }

  return {
    posts: feed?.posts,
    status,
    hasMore: feed !== undefined && feed.page < feed.totalPages,
    loadMore: () => {
      if (!feed || loading) return
      setLoadingMore(true)
      void load(feed.page + 1, new AbortController()).finally(() => setLoadingMore(false))
    },
    reload: () => setVersion((current) => current + 1),
    toggleLike,
  }
}
