import { Link } from 'react-router'
import tasklyLogo from '../../../assets/taskly-logo.svg'
import { NavigationIcon } from '../atoms/NavigationIcon'

interface AuthenticatedNavbarProps {
  displayName: string
  displayJobTitle: string
  initials: string
  mobileMenuOpen: boolean
  onToggleMobileMenu: () => void
}

export function AuthenticatedNavbar({
  displayName,
  displayJobTitle,
  initials,
  mobileMenuOpen,
  onToggleMobileMenu,
}: AuthenticatedNavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E6EAF2] bg-white/95 backdrop-blur">
      <div className="flex min-h-16 items-center gap-3 px-4 sm:px-6 lg:justify-end lg:px-8">
        <button
          aria-controls="mobile-main-navigation"
          aria-expanded={mobileMenuOpen}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          className="text-taskly-brand-text hover:bg-taskly-palette-003 focus-visible:outline-taskly-action grid size-10 shrink-0 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden"
          onClick={onToggleMobileMenu}
          type="button"
        >
          <NavigationIcon name={mobileMenuOpen ? 'close' : 'menu'} />
        </button>
        <Link
          aria-label="Taskly home"
          className="text-taskly-brand-text flex shrink-0 items-center gap-2 font-bold tracking-[0.02em] lg:hidden"
          to="/project"
        >
          <img
            alt=""
            aria-hidden="true"
            className="h-5 w-[18px]"
            height={20}
            src={tasklyLogo}
            width={18}
          />
          <span className="text-lg leading-6">TASKLY</span>
        </Link>

        <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-4 lg:ml-0">
          <div className="hidden min-w-0 text-right sm:block">
            <p className="text-taskly-brand-text max-w-48 truncate text-sm leading-5 font-semibold">
              {displayName}
            </p>
            <p className="text-taskly-text-muted max-w-48 truncate text-xs leading-4">
              {displayJobTitle}
            </p>
          </div>
          <div
            aria-label={`User initials: ${initials}`}
            className="bg-taskly-palette-002 text-taskly-brand-text grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold"
            role="img"
          >
            {initials}
          </div>
        </div>
      </div>
    </header>
  )
}
