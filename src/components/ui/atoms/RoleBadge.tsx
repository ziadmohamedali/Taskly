interface RoleBadgeProps {
  role: string
}

const roleStyles: Record<string, string> = {
  owner: 'bg-taskly-brand-text text-white',
  admin: 'bg-taskly-brand-text text-white',
  member: 'bg-taskly-palette-002 text-taskly-palette-001',
  viewer: 'bg-taskly-info text-taskly-palette-001',
}

export function RoleBadge({ role }: RoleBadgeProps) {
  return (
    <span
      className={`text-taskly-micro block w-fit max-w-full truncate rounded-full px-3 py-0.5 uppercase ${
        roleStyles[role.toLowerCase()] ?? roleStyles.viewer
      }`}
    >
      {role || 'Unknown'}
    </span>
  )
}
