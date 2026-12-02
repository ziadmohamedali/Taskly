import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ className = '', ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`min-h-12 rounded-lg px-4 py-3 text-base font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0052CC] disabled:cursor-wait disabled:opacity-70 ${className}`}
    />
  )
}
