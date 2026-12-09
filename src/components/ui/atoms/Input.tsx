import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement>

export function Input({ className = '', ...inputText }: InputProps) {
  return (
    <input
      {...inputText}
      className={`rounded-auth-field bg-taskly-input text-taskly-brand-text placeholder:text-taskly-placeholder focus:border-taskly-action focus:ring-taskly-action/10 aria-invalid:border-taskly-error mt-1.5 block h-[52px] w-full border border-transparent px-4 py-[13px] text-base leading-6 transition outline-none focus:ring-4 ${className}`}
    />
  )
}
