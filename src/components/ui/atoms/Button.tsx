import type { ButtonHTMLAttributes } from 'react'
import { twMerge } from 'tailwind-merge'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'plain' | 'gradient'
}

const variants = {
  plain: '',
  gradient:
    'from-taskly-primary-strong to-taskly-action hover:from-taskly-action-hover-start hover:to-taskly-action-hover-end bg-linear-to-r text-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]',
}

export function Button({
  className = '',
  variant = 'plain',
  ...btnText
}: ButtonProps) {
  return (
    <button
      {...btnText}
      className={twMerge(
        'min-h-auth-control rounded-auth-field focus-visible:outline-taskly-action px-4 py-[14px] text-sm leading-5 font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-70',
        variants[variant],
        className,
      )}
    />
  )
}
