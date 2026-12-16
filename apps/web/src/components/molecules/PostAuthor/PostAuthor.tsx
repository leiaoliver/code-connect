import { Icon } from '../../atoms/Icon'

export function PostAuthor({ username }: { username: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-base font-semibold text-muted">
      <Icon name="account-circle" className="size-8 shrink-0" />
      <span className="truncate">@{username}</span>
    </div>
  )
}
