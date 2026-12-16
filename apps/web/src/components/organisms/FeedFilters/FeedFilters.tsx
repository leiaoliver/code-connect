import { Tag } from '../../atoms/Tag'
import { SearchField } from '../../molecules/SearchField'

type FeedFiltersProps = {
  search: string
  onSearchChange: (search: string) => void
  /** Tags on offer. Selected ones appear even if they are not here. */
  tags: string[]
  selectedTags: string[]
  onToggleTag: (tag: string) => void
  onClear: () => void
}

export function FeedFilters({ search, onSearchChange, tags, selectedTags, onToggleTag, onClear }: FeedFiltersProps) {
  return (
    <search className="flex flex-col gap-4">
      <SearchField label="Digite o que você procura" value={search} onChange={onSearchChange} maxLength={200} />
      <div className="flex flex-col items-start justify-between gap-x-6 gap-y-3 sm:flex-row">
        <ul aria-label="Filtrar por tag" className="flex min-w-0 flex-wrap gap-3 sm:gap-x-6">
          {[...new Set([...tags, ...selectedTags])].map((tag) => (
            <li key={tag} className="max-w-full">
              <Tag selected={selectedTags.includes(tag)} onClick={() => onToggleTag(tag)}>
                {tag}
              </Tag>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 cursor-pointer rounded py-1 text-lg/normal text-muted hover:text-offwhite focus-visible:outline-2 focus-visible:outline-primary"
        >
          Limpar tudo
        </button>
      </div>
    </search>
  )
}
