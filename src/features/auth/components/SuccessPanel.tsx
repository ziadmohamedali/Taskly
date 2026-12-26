import type { ReactNode } from 'react'

interface SuccessPanelProps {
  message: string
  children?: ReactNode
  className?: string
}

export function SuccessPanel({
  message,
  children,
  className = '',
}: SuccessPanelProps) {
  return (
    <div className={`rounded-[4px] bg-[#82F9BE]/30 p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <svg
          aria-hidden="true"
          className="size-5 shrink-0 text-[#005235]"
          fill="none"
          viewBox="0 0 16 16"
        >
          <circle cx="8" cy="8" r="7" fill="currentColor" />
          <path
            d="m4.5 8 2.2 2.2 4.8-4.8"
            stroke="white"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
        <p className="text-taskly-body-small text-[#005235]" role="status">
          {message}
        </p>
      </div>
      {children && (
        <div className="text-taskly-caption mt-3 border-t border-[#005235]/10 pt-3">
          {children}
        </div>
      )}
    </div>
  )
}
