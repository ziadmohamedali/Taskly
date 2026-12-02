interface FieldErrorProps {
  id: string
  message?: string | undefined
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) return null

  return (
    <p className="mt-1.5 text-xs leading-4 text-[#BA1A1A]" id={id} role="alert">
      {message}
    </p>
  )
}
