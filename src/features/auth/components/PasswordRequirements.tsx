import { passwordRequirementStatus } from '../schemas/auth.schema'

interface PasswordRequirementsProps {
  id: string
  password: string
}

export function PasswordRequirements({
  id,
  password,
}: PasswordRequirementsProps) {
  const requirements = passwordRequirementStatus(password)

  return (
    <ul
      aria-label="Password requirements"
      className="rounded-auth-card bg-taskly-info text-taskly-text-secondary space-y-2 px-4 py-4 text-xs leading-4"
      id={id}
    >
      {[
        ['length', 'At least 8 characters'],
        ['letterAndNumber', 'One uppercase, lowercase, and digit'],
        ['specialCharacter', 'One special character'],
      ].map(([key, text]) => {
        const complete = requirements[key as keyof typeof requirements]
        return (
          <li className="flex items-center gap-2" key={key}>
            <span
              aria-hidden="true"
              className={`grid size-3 place-items-center rounded-full border text-[8px] leading-none font-bold ${
                complete
                  ? 'border-taskly-success text-taskly-success-strong'
                  : 'border-taskly-neutral'
              }`}
            >
              {complete ? '✓' : ''}
            </span>
            {text}
          </li>
        )
      })}
    </ul>
  )
}
