import { useEffect, useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, X } from 'lucide-react'
import { DocSlotLogo } from '../../../components/landing/DocSlotLogo'
import { cn } from '../../../lib/utils'
import { useAuth } from '../../auth/context/authContext'
import { focusRing } from '../../doctors/components/doctorStyles'
import { dashboardMessages } from '../dashboardMessages'
import { AccountNavigation } from './AccountNavigation'
import { RoleAccessNotice } from './RoleAccessNotice'

const MOBILE_NAV_ID = 'account-mobile-navigation'

export function AccountLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  const closeMenu = () => setIsMenuOpen(false)

  const handleSignOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  // Doctors use the dedicated doctor workspace instead of the patient area.
  if (user?.role === 'DOCTOR') {
    return <Navigate to="/doctor/dashboard" replace />
  }

  const isPatient = user?.role === 'PATIENT'

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <DocSlotLogo />

          <div className="flex items-center gap-2">
            {user?.email && (
              <span className="hidden max-w-56 truncate text-sm text-slate-600 sm:inline">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 motion-reduce:transition-none',
                focusRing,
              )}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">
                {dashboardMessages.navigation.signOut}
              </span>
              <span className="sr-only sm:hidden">
                {dashboardMessages.navigation.signOut}
              </span>
            </button>

            {isPatient && (
              <button
                type="button"
                aria-label={
                  isMenuOpen
                    ? dashboardMessages.navigation.closeMenu
                    : dashboardMessages.navigation.openMenu
                }
                aria-expanded={isMenuOpen}
                aria-controls={MOBILE_NAV_ID}
                onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
                className={cn(
                  'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden',
                  focusRing,
                )}
              >
                {isMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {isPatient && (
          <div
            id={MOBILE_NAV_ID}
            hidden={!isMenuOpen}
            className="border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
              <AccountNavigation onNavigate={closeMenu} />
            </div>
          </div>
        )}
      </header>

      {isPatient ? (
        <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 px-4 py-8 sm:px-6">
          <aside className="hidden w-64 shrink-0 lg:block">
            <p className="px-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              {dashboardMessages.navigation.heading}
            </p>
            <div className="mt-3">
              <AccountNavigation />
            </div>
          </aside>

          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      ) : (
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-start px-4 py-10 sm:px-6">
          <RoleAccessNotice
            role={user?.role ?? null}
            onSignOut={handleSignOut}
          />
        </main>
      )}
    </div>
  )
}
