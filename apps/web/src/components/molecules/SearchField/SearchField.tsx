import { Icon } from '../../atoms/Icon'

type SearchFieldProps = { label: string; value: string; onChange: (value: string) => void; maxLength?: number }

/** The label doubles as the placeholder. */
export function SearchField({ label, value, onChange, maxLength }: SearchFieldProps) {
  return (
    <label className="flex cursor-text items-center gap-4 rounded bg-surface px-4 py-2 text-muted-light focus-within:outline-2 focus-within:outline-primary">
      <Icon name="search" className="size-8 shrink-0" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="w-full min-w-0 text-xl/normal outline-none placeholder:text-muted-light"
      />
    </label>
  )
}
