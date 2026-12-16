import { useId } from 'react'
import { Label } from '../../atoms/Label'

type FileFieldProps = {
  label: string
  name?: string
  /** File types to offer, as in the `accept` attribute. */
  accept?: string
  onSelect: (file: File | null) => void
}

export function FileField({ label, name, accept, onSelect }: FileFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        type="file"
        name={name}
        accept={accept}
        onChange={(e) => onSelect(e.target.files?.[0] ?? null)}
        className="w-full cursor-pointer rounded text-base text-muted-light file:mr-4 file:cursor-pointer file:rounded file:bg-muted file:px-4 file:py-2 file:text-surface focus-visible:outline-2 focus-visible:outline-primary"
      />
    </div>
  )
}
