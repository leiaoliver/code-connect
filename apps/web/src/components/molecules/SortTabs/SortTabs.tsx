type SortTabsProps<T extends string> = {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** Chooses one order for a list. */
export function SortTabs<T extends string>({ label, options, value, onChange }: SortTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex justify-center gap-6">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="cursor-pointer rounded px-1 text-xl/normal text-muted hover:text-offwhite focus-visible:outline-2 focus-visible:outline-primary aria-pressed:font-semibold aria-pressed:text-primary aria-pressed:underline"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
