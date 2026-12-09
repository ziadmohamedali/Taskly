interface FieldErrorProps {
  id: string
  message?: string | undefined
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null

  return (
    <p
      className="text-taskly-error mt-1.5 text-xs leading-4"
      id={id}
      role="alert"
    >
      {message}
    </p>
  )
}
