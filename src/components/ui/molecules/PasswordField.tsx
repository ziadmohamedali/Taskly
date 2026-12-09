import type { ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { Input } from '../atoms/Input'
import { Label } from '../atoms/Label'

interface PasswordFieldProps {
  id: string
  label: string
  placeholder: string
  registration: UseFormRegisterReturn
  showPassword: boolean
  onToggleVisibility: () => void
  ariaDescribedBy?: string | undefined
  ariaInvalid?: boolean
  error?: ReactNode
}

export function PasswordField({
  id,
  label,
  placeholder,
  registration,
  showPassword,
  onToggleVisibility,
  ariaDescribedBy,
  ariaInvalid,
  error,
}: PasswordFieldProps) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          {...registration}
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid}
          autoComplete={
            id === 'login-password' ? 'current-password' : 'new-password'
          }
          className="pr-12"
          id={id}
          placeholder={placeholder}
          type={showPassword ? 'text' : 'password'}
        />
        <button
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
          className="rounded-icon-button text-taskly-text-muted hover:bg-taskly-hover focus-visible:outline-taskly-action absolute inset-y-1.5 right-1.5 grid size-8 place-items-center focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={onToggleVisibility}
          type="button"
        >
          {showPassword ? (
            <svg
              aria-hidden="true"
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.7 10.7 0 0112 5c5.2 0 8.5 4.8 9 6-.2.5-1.2 2.1-3.1 3.5M6.2 6.2C4.2 7.6 3.2 9.5 3 11c.5 1.2 3.8 6 9 6 1 0 1.9-.2 2.7-.5"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M3 12s3.2-6 9-6 9 6 9 6-3.2 6-9 6-9-6-9-6z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <circle
                cx="12"
                cy="12"
                r="2.5"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          )}
        </button>
      </div>
      {error}
    </div>
  )
}
