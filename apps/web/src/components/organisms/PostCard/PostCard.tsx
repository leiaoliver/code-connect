import type { Post } from '../../../services/posts'
import { Heading } from '../../atoms/Heading'
import { Icon } from '../../atoms/Icon'
import { Tag } from '../../atoms/Tag'
import { PostAuthor } from '../../molecules/PostAuthor'
import { PostThumbnail } from '../../molecules/PostThumbnail'

type PostCardProps = { post: Post; onToggleLike: (post: Post) => void }

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export function PostCard({ post, onToggleLike }: PostCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg bg-surface">
      <PostThumbnail src={post.thumbnailUrl} />
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          <Heading as="h2" size="md">
            {post.title}
          </Heading>
          <p className="line-clamp-3 text-base wrap-break-word text-muted-light">{post.description}</p>
        </div>
        {post.tags.length > 0 && (
          <ul aria-label="Tags" className="flex flex-wrap gap-2.5">
            {post.tags.map((tag) => (
              <li key={tag} className="max-w-full">
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-base text-muted">
            <button
              type="button"
              aria-pressed={post.likedByMe}
              aria-label={`Curtir, ${plural(post.likesCount, 'curtida', 'curtidas')}`}
              onClick={() => onToggleLike(post)}
              className="flex min-w-6 cursor-pointer flex-col items-center rounded hover:text-offwhite focus-visible:outline-2 focus-visible:outline-primary aria-pressed:text-primary"
            >
              <Icon name="code" className="size-6" />
              {post.likesCount}
            </button>
            <p className="flex min-w-6 flex-col items-center">
              <Icon name="chat" className="size-6" />
              <span aria-hidden="true">{post.commentsCount}</span>
              <span className="sr-only">{plural(post.commentsCount, 'comentário', 'comentários')}</span>
            </p>
          </div>
          <PostAuthor username={post.author.username} />
        </div>
      </div>
    </article>
  )
}
