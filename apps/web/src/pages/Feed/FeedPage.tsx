import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Alert } from '../../components/atoms/Alert'
import { Button } from '../../components/atoms/Button'
import { Text } from '../../components/atoms/Text'
import { SortTabs } from '../../components/molecules/SortTabs'
import { FeedFilters } from '../../components/organisms/FeedFilters'
import { PostList } from '../../components/organisms/PostList'
import { PublishDialog, type PublishValues } from '../../components/organisms/PublishDialog'
import { SideMenu } from '../../components/organisms/SideMenu'
import { AppTemplate } from '../../components/templates/AppTemplate'
import { useSignedIn } from '../../hooks/useSignedIn'
import { getErrorStatus } from '../../services/api'
import { signOut } from '../../services/auth'
import { createPost, uploadThumbnail, type Post } from '../../services/posts'
import { listTags } from '../../services/tags'
import { useFeed } from './useFeed'

type Order = 'recentes' | 'populares'

const orders: { value: Order; label: string }[] = [
  { value: 'recentes', label: 'Recentes' },
  { value: 'populares', label: 'Populares' },
]
const tagsOnOffer = 6
const typingPause = 300

/** Everyone can read the feed; publishing and liking ask for a login. The filters live in the address. */
export function FeedPage() {
  const navigate = useNavigate()
  const signedIn = useSignedIn()
  const [params, setParams] = useSearchParams()
  const search = params.get('busca') ?? ''
  const selectedTags = params.getAll('tag')
  const order: Order = params.get('ordem') === 'populares' ? 'populares' : 'recentes'

  const { posts, status, hasMore, loadMore, reload, toggleLike } = useFeed(
    { search, tags: selectedTags, sort: order === 'populares' ? '-likes' : '-createdAt' },
    signedIn,
  )
  const [tags, setTags] = useState<string[]>([])
  const [tagsVersion, setTagsVersion] = useState(0)
  const [notice, setNotice] = useState<string>()
  const [publishing, setPublishing] = useState(false)
  const [publishPending, setPublishPending] = useState(false)
  const [publishError, setPublishError] = useState<string>()

  const [text, setText] = useDebouncedSearch(search, (value) =>
    updateParams((next) => (value ? next.set('busca', value) : next.delete('busca'))),
  )

  useEffect(() => {
    const controller = new AbortController()
    listTags(tagsOnOffer, controller.signal)
      .then((list) => setTags(list.map((tag) => tag.name)))
      // The feed works without them.
      .catch(() => {})
    return () => controller.abort()
  }, [tagsVersion])

  function updateParams(change: (next: URLSearchParams) => void) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        change(next)
        return next
      },
      { replace: true },
    )
  }

  function handleToggleTag(tag: string) {
    updateParams((next) => (next.has('tag', tag) ? next.delete('tag', tag) : next.append('tag', tag)))
  }

  function handleClear() {
    setText('')
    updateParams((next) => {
      next.delete('busca')
      next.delete('tag')
    })
  }

  async function handleToggleLike(post: Post) {
    if (!signedIn) {
      navigate('/login')
      return
    }
    setNotice(undefined)
    try {
      await toggleLike(post)
    } catch (error) {
      if (getErrorStatus(error) === 401) navigate('/login')
      else setNotice('Não foi possível atualizar a curtida. Tente novamente em instantes.')
    }
  }

  function handleOpenPublish() {
    if (!signedIn) {
      navigate('/login')
      return
    }
    setPublishError(undefined)
    setPublishing(true)
  }

  async function handlePublish({ thumbnail, ...values }: PublishValues) {
    setPublishError(undefined)
    setNotice(undefined)
    setPublishPending(true)
    try {
      const post = await createPost(values)
      // The post exists from here on: trying again would publish it twice.
      if (thumbnail) {
        await uploadThumbnail(post.id, thumbnail).catch(() =>
          setNotice('Seu post foi publicado, mas não foi possível enviar a imagem.'),
        )
      }
      setPublishing(false)
      // Where the new post comes first.
      setText('')
      setParams({}, { replace: true })
      reload()
      setTagsVersion((current) => current + 1)
    } catch (error) {
      if (getErrorStatus(error) === 401) navigate('/login')
      else setPublishError('Não foi possível publicar. Tente novamente em instantes.')
    } finally {
      setPublishPending(false)
    }
  }

  return (
    <AppTemplate
      title="Feed"
      menu={<SideMenu signedIn={signedIn} onPublish={handleOpenPublish} onSignOut={signOut} />}
    >
      <div className="flex flex-col gap-8 lg:gap-14">
        <FeedFilters
          search={text}
          onSearchChange={setText}
          tags={tags}
          selectedTags={selectedTags}
          onToggleTag={handleToggleTag}
          onClear={handleClear}
        />
        <div className="flex flex-col gap-8">
          <SortTabs
            label="Ordenar por"
            options={orders}
            value={order}
            onChange={(value) =>
              updateParams((next) => (value === 'populares' ? next.set('ordem', value) : next.delete('ordem')))
            }
          />
          {notice && <Alert>{notice}</Alert>}
          <section aria-label="Resultados" aria-busy={status === 'loading'} className="flex flex-col gap-8">
            {posts && posts.length > 0 && <PostList posts={posts} onToggleLike={handleToggleLike} />}
            <div role="status" className="empty:hidden">
              {status === 'loading' && !posts && <Text>Carregando…</Text>}
              {status === 'ready' && posts?.length === 0 && <Text>Nenhum post encontrado.</Text>}
            </div>
            {status === 'failed' && (
              <>
                <Alert>Não foi possível carregar os posts.</Alert>
                <Button variant="outline" onClick={reload}>
                  Tentar novamente
                </Button>
              </>
            )}
            {hasMore && status !== 'failed' && (
              <Button variant="outline" aria-disabled={status === 'loading'} onClick={loadMore}>
                Carregar mais
              </Button>
            )}
          </section>
        </div>
      </div>
      {publishing && (
        <PublishDialog
          onSubmit={handlePublish}
          onClose={() => setPublishing(false)}
          error={publishError}
          pending={publishPending}
        />
      )}
    </AppTemplate>
  )
}

/** Text of the search field, applied after a pause in the typing. Follows `search` when it changes elsewhere. */
function useDebouncedSearch(search: string, onSearch: (search: string) => void) {
  const [text, setText] = useState(search)
  const [seen, setSeen] = useState(search)
  const [applied, setApplied] = useState(search)

  if (search !== seen) {
    setSeen(search)
    if (search !== applied) {
      setApplied(search)
      setText(search)
    }
  }

  useEffect(() => {
    const value = text.trim()
    if (value === search) return
    const timer = setTimeout(() => {
      setApplied(value)
      onSearch(value)
    }, typingPause)
    return () => clearTimeout(timer)
    // Only typing starts the count again, not a new `onSearch`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, search])

  return [text, setText] as const
}
