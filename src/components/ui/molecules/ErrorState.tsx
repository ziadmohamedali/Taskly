import projectError from '../../../assets/projectError.svg'
import { Button } from '../atoms/Button'

interface ErrorStateProps {
  message: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center text-center"
      role="alert"
    >
      <img
        alt=""
        aria-hidden="true"
        className="size-16"
        height={64}
        src={projectError}
        width={64}
      />
      <h1 className="text-taskly-heading-3 text-taskly-brand-text mt-6">
        Something went wrong
      </h1>
      <p className="text-taskly-body-large text-taskly-palette-001 mt-2 max-w-xs">
        {message}
      </p>
      <Button
        className="bg-taskly-brand-text hover:bg-taskly-primary mt-6 px-6 text-base text-white"
        onClick={onRetry}
        type="button"
      >
        Retry Connection
      </Button>
    </div>
  )
}
