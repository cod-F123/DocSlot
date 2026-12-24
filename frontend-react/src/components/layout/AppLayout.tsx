import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { messages } from '../../lib/messages'
import { cn } from '../../lib/utils'
import { DocSlotLogo } from '../landing/DocSlotLogo'
import { focusRing } from '../landing/landingContent'
import { GetStartedLink } from './GetStartedLink'

const MOBILE_NAV_ID = 'app-mobile-navigation'

const navItems = [
  { to: '/doctors', label: messages.navigation.doctors, end: false },
  { to: '/appointments', label: messages.navigation.appointments, end: false },
]

export function AppLayout() {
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

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <DocSlotLogo />

          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label={messages.navigation.mainLabel}
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    focusRing,
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <GetStartedLink />

            <button
              type="button"
              aria-label={
                isMenuOpen
                  ? messages.navigation.closeMenu
                  : messages.navigation.openMenu
              }
              aria-expanded={isMenuOpen}
              aria-controls={MOBILE_NAV_ID}
              onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden',
                focusRing,
              )}
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <nav
            id={MOBILE_NAV_ID}
            aria-label={messages.navigation.mobileLabel}
            className="border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      focusRing,
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 px-4 py-10">
        <Outlet />
      </main>
    </div>
  )
}
