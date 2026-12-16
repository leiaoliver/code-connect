import { useId, type ComponentProps } from 'react'
import { Input } from '../../atoms/Input'
import { Label } from '../../atoms/Label'

type FormFieldProps = Omit<ComponentProps<'input'>, 'id'> & { label: string }

export function FormField({ label, ...props }: FormFieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  )
}
