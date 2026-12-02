import type { InputHTMLAttributes } from 'react'

type InputProps = InputHTMLAttributes<HTMLInputElement>

export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      {...props}
      className={`mt-1.5 block h-12 w-full rounded-[4px] border border-transparent bg-[#D7E2FF] px-4 text-base leading-6 text-[#001848] transition outline-none placeholder:text-[#737685] focus:border-[#0052CC] focus:ring-4 focus:ring-[#0052CC]/10 aria-invalid:border-[#BA1A1A] ${className}`}
    />
  )
}
