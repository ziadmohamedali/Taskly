import { Link } from 'react-router'

export function BackToLoginLink() {
  return (
    <Link
      className="text-taskly-brand-text focus-visible:outline-taskly-action mx-auto flex w-fit items-center justify-center gap-2 text-sm leading-5 font-semibold underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      to="/login"
    >
      <span aria-hidden="true">←</span>
      Back to log in
    </Link>
  )
}
