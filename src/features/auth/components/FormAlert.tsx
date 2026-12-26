interface FormAlertProps {
  message: string
}

export function FormAlert({ message }: FormAlertProps) {
  if (!message) return null

  return (
    <p
      className="rounded-auth-card bg-taskly-error/8 text-taskly-error px-3 py-2 text-sm"
      role="alert"
    >
      {message}
    </p>
  )
}
