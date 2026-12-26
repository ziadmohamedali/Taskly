import { getUserInitials } from '../../../features/auth/utils/getUserInitials'
import { NavigationIcon } from './NavigationIcon'

interface AvatarProps {
  name: string | null
}

/** Decorative: always render it next to the person's name. */
export function Avatar({ name }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="bg-taskly-palette-002 text-taskly-brand-text grid size-12 shrink-0 place-items-center rounded-lg text-sm font-bold"
    >
      {name ? getUserInitials(name) : <NavigationIcon name="person" />}
    </span>
  )
}
