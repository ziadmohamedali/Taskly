import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ className = '', ...btnText }: ButtonProps) {
  return (
    <button
      {...btnText}
      className={`min-h-auth-control rounded-auth-field focus-visible:outline-taskly-action px-4 py-[14px] text-sm leading-5 font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-70 ${className}`}
    />
  )
}
