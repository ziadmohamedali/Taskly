import type { LabelHTMLAttributes } from 'react'

type LabelProps = LabelHTMLAttributes<HTMLLabelElement>

export function Label({ className = '', ...props }: LabelProps) {
  return (
    <label
      {...props}
      className={`block px-1 text-[11px] leading-4 font-bold text-[#4F5F7B] ${className}`}
    />
  )
}
