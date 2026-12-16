import type { Post } from '../../../services/posts'
import { PostCard } from '../PostCard'

type PostListProps = { posts: Post[]; onToggleLike: (post: Post) => void }

export function PostList({ posts, onToggleLike }: PostListProps) {
  return (
    <ul aria-label="Posts" className="grid gap-6 md:grid-cols-2">
      {posts.map((post) => (
        <li key={post.id} className="min-w-0">
          <PostCard post={post} onToggleLike={onToggleLike} />
        </li>
      ))}
    </ul>
  )
}
