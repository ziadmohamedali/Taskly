import type { ReactNode } from 'react'

export type NavigationIconName =
  | 'projects'
  | 'statistics'
  | 'epics'
  | 'tasks'
  | 'members'
  | 'details'
  | 'collapse'
  | 'expand'
  | 'chevron'
  | 'logout'
  | 'menu'
  | 'close'
  | 'person'
  | 'invite'

interface NavigationIconProps {
  name: NavigationIconName
  className?: string
}

const icons: Record<NavigationIconName, ReactNode> = {
  projects: (
    <>
      <path d="M3.5 7.5h6l2 2h9v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
      <path d="M3.5 9.5h17" />
    </>
  ),
  statistics: (
    <>
      <path d="M4 19.5h16" />
      <path d="M6.5 16v-4M12 16V6.5M17.5 16v-7" />
    </>
  ),
  epics: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  tasks: (
    <>
      <path d="m4.5 7 1.5 1.5L9 5.5M11.5 7H20M4.5 13l1.5 1.5L9 11.5m2.5 1.5H20M4.5 19l1.5 1.5L9 17.5m2.5 1.5H20" />
    </>
  ),
  members: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19v-1a5.5 5.5 0 0 1 11 0v1ZM16 5.5a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 3.5 4.4v.6" />
    </>
  ),
  details: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  collapse: <path d="m14.5 5-7 7 7 7" />,
  expand: <path d="m9.5 5 7 7-7 7" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  logout: (
    <>
      <path d="M10 5H5.5A1.5 1.5 0 0 0 4 6.5v11A1.5 1.5 0 0 0 5.5 19H10" />
      <path d="M14 8l4 4-4 4M8 12h10" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  person: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 19.5v-1a6.5 6.5 0 0 1 13 0v1Z" />
    </>
  ),
  invite: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19v-1a5.5 5.5 0 0 1 11 0v1ZM18.5 8v6M15.5 11h6" />
    </>
  ),
}

export function NavigationIcon({
  name,
  className = 'size-5',
}: NavigationIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {icons[name]}
    </svg>
  )
}
