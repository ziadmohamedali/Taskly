import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import type { ReactNode } from 'react'
import { AuthenticatedNavbar } from '../../../components/ui/organisms/AuthenticatedNavbar'
import { AuthenticatedSidebar } from '../../../components/ui/organisms/AuthenticatedSidebar'
import { MobileBottomNavigation } from '../../../components/ui/organisms/MobileBottomNavigation'
import { useAuth } from '../hooks/useAuth'
import { getUserInitials } from '../utils/getUserInitials'
import { useProjects } from '../../projects/hooks/useProjects'

interface AuthenticatedLayoutProps {
  children: ReactNode
}

export function AuthenticatedLayout({ children }: AuthenticatedLayoutProps) {
  const { user, profileError, signOut } = useAuth()
  const { activeProject, isOnProjectRoute } = useProjects()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const signingOutRef = useRef(false)

  const displayName = user?.name || user?.email || 'Your account'
  const displayJobTitle = user?.jobTitle || 'Taskly member'
  const initials = getUserInitials(user?.name || user?.email)

  useEffect(() => {
    if (!mobileMenuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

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
    <div className="font-taskly-inter text-taskly-text-primary min-h-screen bg-white">
      <div className="flex min-h-screen">
        <AuthenticatedSidebar
          displayName={displayName}
          displayJobTitle={displayJobTitle}
          activeProjectId={activeProject?.id ?? null}
          activeProjectName={activeProject?.name ?? null}
          isCollapsed={sidebarCollapsed}
          isOnProjectRoute={isOnProjectRoute}
          isSigningOut={isSigningOut}
          onCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
          onSignOut={() => void handleSignOut()}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <AuthenticatedNavbar
            displayName={displayName}
            displayJobTitle={displayJobTitle}
            initials={initials}
            mobileMenuOpen={mobileMenuOpen}
            onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
          />
          <main className="min-w-0 flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pt-8 lg:px-10 lg:pb-10">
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

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#001848]/35 lg:hidden">
          <button
            aria-label="Close navigation menu"
            className="absolute inset-0 size-full cursor-default"
            onClick={() => setMobileMenuOpen(false)}
            tabIndex={-1}
            type="button"
          />
          <AuthenticatedSidebar
            displayName={displayName}
            displayJobTitle={displayJobTitle}
            activeProjectId={activeProject?.id ?? null}
            activeProjectName={activeProject?.name ?? null}
            isMobileDrawer
            isOnProjectRoute={isOnProjectRoute}
            isSigningOut={isSigningOut}
            onNavigate={() => setMobileMenuOpen(false)}
            onSignOut={() => void handleSignOut()}
          />
        </div>
      )}
      <MobileBottomNavigation />
    </div>
  )
}
