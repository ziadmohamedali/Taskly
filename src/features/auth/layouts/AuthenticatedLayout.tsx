import { useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import type { ReactNode } from 'react'
import tasklyLogo from '../../../assets/taskly-logo.svg'
import { useAuth } from '../hooks/useAuth'
import { getUserInitials } from '../utils/getUserInitials'

interface AuthenticatedLayoutProps {
  children: ReactNode
}

interface ProjectNavigationProps {
  onNavigate?: () => void
}

function ProjectNavigation({ onNavigate }: ProjectNavigationProps) {
  return (
    <nav aria-label="Main navigation">
      <NavLink
        className={({ isActive }) =>
          `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
            isActive
              ? 'bg-taskly-info text-taskly-brand-text'
              : 'text-taskly-text-secondary hover:bg-taskly-palette-003 hover:text-taskly-brand-text'
          }`
        }
        onClick={onNavigate}
        to="/project"
      >
        <svg
          aria-hidden="true"
          className="size-5 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
        >
          <rect
            height="14"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.7"
            width="18"
            x="3"
            y="5"
          />
          <path
            d="M8 9h8M8 13h5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.7"
          />
        </svg>
        Projects
      </NavLink>
    </nav>
  )
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const { user, profileError, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const signingOutRef = useRef(false)

  const displayName = user?.name || user?.email || 'Your account'
  const displayJobTitle = user?.jobTitle || 'Taskly member'
  const initials = getUserInitials(user?.name || user?.email)

  const handleSignOut = async () => {
    if (signingOutRef.current) return
    signingOutRef.current = true
    setIsSigningOut(true)
    try {
      await signOut()
      navigate('/login', {
        replace: true,
        state: { authNotice: 'You have been signed out.' },
      })
    } catch {
      navigate('/login', {
        replace: true,
        state: {
          authError:
            "We couldn't confirm logout with the server, but this device is signed out.",
        },
      })
    } finally {
      signingOutRef.current = false
      setIsSigningOut(false)
    }
  }

  return (
    <div className="font-taskly-inter text-taskly-text-primary bg-taskly-background min-h-screen">
      <header className="relative z-10 border-b border-[#E6EAF2] bg-white">
        <div className="mx-auto flex min-h-16 w-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-controls="mobile-main-navigation"
              aria-expanded={mobileMenuOpen}
              aria-label={
                mobileMenuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              className="text-taskly-text-secondary focus-visible:outline-taskly-action hover:bg-taskly-palette-003 grid size-10 shrink-0 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden"
              onClick={() => setMobileMenuOpen((open) => !open)}
              type="button"
            >
              {mobileMenuOpen ? (
                <svg
                  aria-hidden="true"
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="m6 6 12 12M18 6 6 18"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2"
                  />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M4 6h16M4 12h16M4 18h16"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2"
                  />
                </svg>
              )}
            </button>
            <Link
              aria-label="Taskly home"
              className="flex shrink-0 items-center gap-2"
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
              <span className="text-taskly-brand-text text-lg leading-6 font-bold tracking-[0.02em]">
                TASKLY
              </span>
            </Link>
          </div>

          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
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
            <button
              className="text-taskly-brand-text focus-visible:outline-taskly-action hover:bg-taskly-palette-003 min-h-10 rounded-md border border-[#D7DCE8] px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2"
              disabled={isSigningOut}
              onClick={() => void handleSignOut()}
              type="button"
            >
              {isSigningOut ? 'Signing out…' : 'Log out'}
            </button>
          </div>
        </div>
        <div
          className="border-t border-[#E6EAF2] bg-white px-4 py-3 lg:hidden"
          hidden={!mobileMenuOpen}
          id="mobile-main-navigation"
        >
          <div className="mb-3 border-b border-[#E6EAF2] px-3 pb-3 sm:hidden">
            <p className="text-taskly-brand-text truncate text-sm font-semibold">
              {displayName}
            </p>
            <p className="text-taskly-text-muted truncate text-xs">
              {displayJobTitle}
            </p>
          </div>
          <ProjectNavigation onNavigate={() => setMobileMenuOpen(false)} />
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 border-r border-[#E6EAF2] bg-white px-4 py-6 lg:block">
          <ProjectNavigation />
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          {profileError && (
            <p
              className="bg-taskly-error/5 text-taskly-error border-taskly-error/30 mb-6 rounded-lg border px-4 py-3 text-sm"
              role="alert"
            >
              {profileError}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
