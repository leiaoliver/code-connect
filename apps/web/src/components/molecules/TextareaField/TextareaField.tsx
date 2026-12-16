import { useId, type ComponentProps } from 'react'
import { Label } from '../../atoms/Label'
import { Textarea } from '../../atoms/Textarea'

type TextareaFieldProps = Omit<ComponentProps<'textarea'>, 'id'> & { label: string }

export function TextareaField({ label, ...props }: TextareaFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} {...props} />
    </div>
  )
}
