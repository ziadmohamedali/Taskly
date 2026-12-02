import type { ComponentProps, ReactNode } from 'react'
import { Input } from '../atoms/Input'
import { Label } from '../atoms/Label'

interface FormFieldProps {
  id: string
  label: string
  hint?: string
  error?: ReactNode
  inputProps: ComponentProps<typeof Input>
}

export function FormField({
  id,
  label,
  hint,
  error,
  inputProps,
}: FormFieldProps) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...inputProps} />
      {hint && (
        <p className="mt-1.5 px-1 text-[11px] leading-4 text-[#64748B]">
          {hint}
        </p>
      )}
      {error}
    </div>
  )
}
