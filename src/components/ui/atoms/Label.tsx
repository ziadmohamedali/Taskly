import type { LabelHTMLAttributes } from 'react'

type LabelProps = LabelHTMLAttributes<HTMLLabelElement>

export function Label({ className = '', ...labelText }: LabelProps) {
  return (
    <label
      {...labelText}
      className={`text-taskly-caption text-taskly-palette-001 block px-1 ${className}`}
    />
  )
}
