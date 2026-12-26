import { Link, useLocation } from 'react-router'
import {
  NavigationIcon,
  type NavigationIconName,
} from '../atoms/NavigationIcon'
import { useProjects } from '../../../features/projects/hooks/useProjects'

export function MobileBottomNavigation() {
  const { hash, pathname } = useLocation()
  const { activeProject, isOnProjectRoute } = useProjects()
  const projectId = activeProject?.id
  const projectPath = (id: string, section: string) =>
    `/project/${encodeURIComponent(id)}/${section}`
  const workspaceItems: {
    icon: NavigationIconName
    label: string
    to: string
    isProjectLink?: boolean
  }[] = [
    { icon: 'projects', label: 'Projects', to: '/project' },
    { icon: 'statistics', label: 'My Stats', to: '/project#statistics' },
  ]
  const projectItems: {
    icon: NavigationIconName
    label: string
    to: string
    isProjectLink: true
  }[] = projectId
    ? [
        {
          icon: 'epics',
          label: 'Epics',
          to: projectPath(projectId, 'epics'),
          isProjectLink: true,
        },
        {
          icon: 'tasks',
          label: 'Tasks',
          to: projectPath(projectId, 'tasks'),
          isProjectLink: true,
        },
        {
          icon: 'members',
          label: 'Members',
          to: projectPath(projectId, 'members'),
          isProjectLink: true,
        },
        {
          icon: 'details',
          label: 'Details',
          to: projectPath(projectId, 'edit'),
          isProjectLink: true,
        },
      ]
    : []
  const navigationItems = [...workspaceItems, ...projectItems]

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6EAF2] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex min-h-16 w-full max-w-[36rem] items-stretch px-1">
        {navigationItems.map((item) => {
          const [targetPath, targetHash = ''] = item.to.split('#')
          const isActive = item.isProjectLink
            ? Boolean(
                projectId &&
                isOnProjectRoute &&
                pathname === targetPath &&
                !hash,
              )
            : pathname === targetPath &&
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
