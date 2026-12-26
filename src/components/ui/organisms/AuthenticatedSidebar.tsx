import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import tasklyLogo from '../../../assets/taskly-logo.svg'
import {
  NavigationIcon,
  type NavigationIconName,
} from '../atoms/NavigationIcon'

interface AuthenticatedSidebarProps {
  activeProjectId: string | null
  activeProjectName: string | null
  displayName: string
  displayJobTitle: string
  isCollapsed?: boolean
  isMobileDrawer?: boolean
  isOnProjectRoute: boolean
  isSigningOut: boolean
  onCollapse?: () => void
  onNavigate?: () => void
  onSignOut: () => void
}

const workspaceLinks: {
  icon: NavigationIconName
  label: string
  to: string
}[] = [
  { icon: 'projects', label: 'Projects', to: '/project' },
  { icon: 'statistics', label: 'My Statistics', to: '/project#statistics' },
]

interface NavigationItemProps {
  collapsed: boolean
  icon: NavigationIconName
  indented?: boolean
  label: string
  onNavigate?: () => void
  to: string
}

function NavigationItem({
  collapsed,
  icon,
  indented = false,
  label,
  onNavigate,
  to,
}: NavigationItemProps) {
  const { hash, pathname } = useLocation()
  const [targetPath, targetHash = ''] = to.split('#')
  const isActive =
    pathname === targetPath && (targetHash ? hash === `#${targetHash}` : !hash)

  return (
    <Link
      aria-current={isActive ? 'page' : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
        isActive
          ? 'text-taskly-brand-text bg-white'
          : 'text-taskly-text-secondary hover:text-taskly-brand-text hover:bg-white/70'
      } ${collapsed ? 'justify-center px-0' : ''} ${indented ? 'ml-2' : ''}`}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      to={to}
    >
      <NavigationIcon className="size-5 shrink-0" name={icon} />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  )
}

export function AuthenticatedSidebar({
  activeProjectId,
  activeProjectName,
  displayName,
  displayJobTitle,
  isCollapsed = false,
  isMobileDrawer = false,
  isOnProjectRoute,
  isSigningOut,
  onCollapse,
  onNavigate,
  onSignOut,
}: AuthenticatedSidebarProps) {
  const [projectExpanded, setProjectExpanded] = useState(true)
  const [projectPopupOpen, setProjectPopupOpen] = useState(false)
  const projectLinks = activeProjectId
    ? [
        {
          icon: 'tasks' as const,
          label: 'Tasks',
          to: `/project/${encodeURIComponent(activeProjectId)}/tasks`,
        },
        {
          icon: 'members' as const,
          label: 'Members',
          to: `/project/${encodeURIComponent(activeProjectId)}/members`,
        },
        {
          icon: 'epics' as const,
          label: 'Epics',
          to: `/project/${encodeURIComponent(activeProjectId)}/epics`,
        },
        {
          icon: 'details' as const,
          label: 'Details',
          to: `/project/${encodeURIComponent(activeProjectId)}/edit`,
        },
      ]
    : []
  const showActiveProject = Boolean(
    isOnProjectRoute && activeProjectId && activeProjectName,
  )

  const handleProjectToggle = () => {
    if (isCollapsed) {
      setProjectPopupOpen((open) => !open)
      return
    }

    setProjectExpanded((expanded) => !expanded)
  }

  const handleNavigate = () => {
    setProjectPopupOpen(false)
    onNavigate?.()
  }

  return (
    <aside
      aria-label={isMobileDrawer ? 'Mobile navigation' : 'Sidebar navigation'}
      className={`bg-taskly-palette-003 relative flex shrink-0 flex-col justify-between p-4 ${
        isMobileDrawer
          ? 'fixed inset-y-0 left-0 z-50 h-dvh w-[min(18rem,85vw)] shadow-xl'
          : `sticky top-0 hidden h-screen transition-[width] duration-200 lg:flex ${
              isCollapsed ? 'w-20' : 'w-64'
            }`
      }`}
      id={isMobileDrawer ? 'mobile-main-navigation' : undefined}
    >
      <div>
        <div className="flex h-8 items-center justify-between">
          <Link
            aria-label="Taskly home"
            className={`text-taskly-brand-text flex min-w-0 items-center gap-2 px-3 font-bold tracking-[0.02em] ${
              isCollapsed && !isMobileDrawer ? 'w-full justify-center' : ''
            }`}
            onClick={handleNavigate}
            to="/project"
          >
            <img
              alt=""
              aria-hidden="true"
              className="h-5 w-[18px] shrink-0"
              height={20}
              src={tasklyLogo}
              width={18}
            />
            {(!isCollapsed || isMobileDrawer) && (
              <span className="truncate text-lg leading-6">TASKLY</span>
            )}
          </Link>
          {isMobileDrawer && (
            <button
              aria-label="Close navigation menu"
              className="text-taskly-brand-text focus-visible:outline-taskly-action grid size-9 shrink-0 place-items-center rounded-md hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2"
              onClick={onNavigate}
              type="button"
            >
              <NavigationIcon name="close" />
            </button>
          )}
        </div>

        {isMobileDrawer && (
          <div className="mt-6 border-b border-[#DDE3F1] px-3 pb-4">
            <p className="text-taskly-brand-text truncate text-sm font-semibold">
              {displayName}
            </p>
            <p className="text-taskly-text-muted truncate text-xs">
              {displayJobTitle}
            </p>
          </div>
        )}

        <nav aria-label="Workspace" className="mt-8 space-y-1">
          {workspaceLinks.map((item) => (
            <NavigationItem
              collapsed={isCollapsed && !isMobileDrawer}
              icon={item.icon}
              key={item.label}
              label={item.label}
              onNavigate={handleNavigate}
              to={item.to}
            />
          ))}
        </nav>

        <div className="my-4 border-t border-[#DDE3F1]" />

        {showActiveProject && (
          <div
            className="relative"
            onBlur={(event) => {
              if (
                !event.relatedTarget ||
                (event.relatedTarget instanceof Node &&
                  !event.currentTarget.contains(event.relatedTarget))
              ) {
                setProjectPopupOpen(false)
              }
            }}
          >
            <button
              aria-expanded={
                isCollapsed && !isMobileDrawer
                  ? projectPopupOpen
                  : projectExpanded
              }
              aria-label={
                isCollapsed && !isMobileDrawer
                  ? `Open ${activeProjectName} links`
                  : `Toggle ${activeProjectName} links`
              }
              className={`bg-taskly-info text-taskly-brand-text flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold transition-colors hover:bg-[#DDE5FF] ${
                isCollapsed && !isMobileDrawer ? 'justify-center px-0' : ''
              }`}
              onClick={handleProjectToggle}
              title={
                isCollapsed && !isMobileDrawer
                  ? (activeProjectName ?? undefined)
                  : undefined
              }
              type="button"
            >
              <NavigationIcon className="size-5 shrink-0" name="projects" />
              {(!isCollapsed || isMobileDrawer) && (
                <>
                  <span className="min-w-0 flex-1 truncate">
                    {activeProjectName}
                  </span>
                  <NavigationIcon
                    className={`size-4 shrink-0 transition-transform ${
                      projectExpanded ? 'rotate-180' : ''
                    }`}
                    name="chevron"
                  />
                </>
              )}
            </button>

            {!isCollapsed && projectExpanded && (
              <nav aria-label="Active project" className="mt-1 space-y-1">
                {projectLinks.map((item) => (
                  <NavigationItem
                    collapsed={false}
                    icon={item.icon}
                    indented
                    key={item.label}
                    label={item.label}
                    onNavigate={handleNavigate}
                    to={item.to}
                  />
                ))}
              </nav>
            )}

            {isCollapsed && !isMobileDrawer && projectPopupOpen && (
              <nav
                aria-label="Active project"
                className="absolute top-0 left-full z-50 ml-2 w-52 rounded-lg border border-[#E0E5F0] bg-white p-2 shadow-lg"
              >
                <p className="text-taskly-brand-text truncate px-3 py-2 text-sm font-semibold">
                  {activeProjectName}
                </p>
                {projectLinks.map((item) => (
                  <NavigationItem
                    collapsed={false}
                    icon={item.icon}
                    indented
                    key={item.label}
                    label={item.label}
                    onNavigate={handleNavigate}
                    to={item.to}
                  />
                ))}
              </nav>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-[#DDE3F1] pt-4">
        {!isMobileDrawer && (
          <button
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`text-taskly-text-secondary hover:text-taskly-brand-text flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-white/70 ${
              isCollapsed ? 'justify-center px-0' : ''
            }`}
            onClick={onCollapse}
            title={isCollapsed ? 'Expand sidebar' : undefined}
            type="button"
          >
            <NavigationIcon
              className="size-5 shrink-0"
              name={isCollapsed ? 'expand' : 'collapse'}
            />
            {!isCollapsed && <span>Collapse</span>}
          </button>
        )}
        <button
          aria-label={isSigningOut ? 'Signing out' : 'Log out'}
          className={`text-taskly-error flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-white/70 disabled:cursor-wait disabled:opacity-60 ${
            isCollapsed && !isMobileDrawer ? 'justify-center px-0' : ''
          }`}
          disabled={isSigningOut}
          onClick={onSignOut}
          title={isCollapsed && !isMobileDrawer ? 'Log out' : undefined}
          type="button"
        >
          <NavigationIcon className="size-5 shrink-0" name="logout" />
          {(!isCollapsed || isMobileDrawer) && (
            <span>{isSigningOut ? 'Signing out…' : 'Logout'}</span>
          )}
        </button>
      </div>
    </aside>
  )
}
