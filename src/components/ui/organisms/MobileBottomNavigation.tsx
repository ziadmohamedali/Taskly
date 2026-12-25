import { Link, useLocation } from 'react-router'
import {
  NavigationIcon,
  type NavigationIconName,
} from '../atoms/NavigationIcon'

const navigationItems: {
  icon: NavigationIconName
  label: string
  to: string
}[] = [
  { icon: 'projects', label: 'Projects', to: '/project' },
  { icon: 'statistics', label: 'My Stats', to: '/project#statistics' },
  { icon: 'epics', label: 'Epics', to: '/project#epics' },
  { icon: 'tasks', label: 'Tasks', to: '/project#tasks' },
  { icon: 'members', label: 'Members', to: '/project#members' },
  { icon: 'details', label: 'Details', to: '/project#details' },
]

export function MobileBottomNavigation() {
  const { hash, pathname } = useLocation()

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6EAF2] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex min-h-16 w-full max-w-[36rem] items-stretch px-1">
        {navigationItems.map((item) => {
          const [targetPath, targetHash = ''] = item.to.split('#')
          const isActive =
            (pathname === targetPath ||
              (targetPath === '/project' &&
                pathname.startsWith('/project/'))) &&
            (targetHash ? hash === `#${targetHash}` : !hash)

          return (
            <Link
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-0.5 text-center text-[10px] leading-3 font-medium ${
                isActive ? 'text-taskly-action' : 'text-taskly-text-secondary'
              }`}
              key={item.label}
              to={item.to}
            >
              <NavigationIcon className="size-5 shrink-0" name={item.icon} />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
