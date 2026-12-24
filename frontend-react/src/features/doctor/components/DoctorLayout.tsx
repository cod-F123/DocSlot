import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldAlert,
  UserRound,
  X,
} from 'lucide-react'
import { DocSlotLogo } from '../../../components/landing/DocSlotLogo'
import { cn } from '../../../lib/utils'
import { useAuth } from '../../auth/context/authContext'
import { DoctorAvatar } from '../../doctors/components/DoctorAvatar'
import { focusRing } from '../../doctors/components/doctorStyles'
import { formatDoctorDisplayName } from '../../doctors/utils/doctorProfileFormat'
import { doctorMessages } from '../doctorMessages'
import { useDoctorProfile } from '../hooks/useDoctorProfile'
import { DoctorVerificationAlert } from './DoctorVerificationAlert'

const MOBILE_NAV_ID = 'doctor-mobile-navigation'

const navItems = [
  {
    to: '/doctor/dashboard',
    label: doctorMessages.navigation.overview,
    icon: LayoutDashboard,
  },
  {
    to: '/doctor/appointments',
    label: doctorMessages.navigation.appointments,
    icon: CalendarDays,
  },
  {
    to: '/doctor/schedule',
    label: doctorMessages.navigation.schedule,
    icon: CalendarClock,
  },
  {
    to: '/doctor/profile',
    label: doctorMessages.navigation.profile,
    icon: UserRound,
  },
] as const

interface DoctorNavigationProps {
  onNavigate?: () => void
}

function DoctorNavigation({ onNavigate }: DoctorNavigationProps) {
  return (
    <nav
      aria-label={doctorMessages.navigation.label}
      className="flex flex-col gap-1"
    >
      {navItems.map((item) => {
        const Icon = item.icon

        return (
          <NavLink
            key={item.to}
            to={item.to}
            end
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors motion-reduce:transition-none',
                focusRing,
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    isActive ? 'text-blue-600' : 'text-slate-400',
                  )}
                  aria-hidden="true"
                />
                {item.label}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

export function DoctorLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const profileQuery = useDoctorProfile()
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

  const profile = profileQuery.data
  const fullName =
    user?.full_name?.trim() ||
    `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim()
  const displayName = fullName
    ? formatDoctorDisplayName(fullName)
    : (user?.email ?? doctorMessages.header.fallbackName)
  const specialtyName = profile?.specialty?.name ?? null

  const verificationBadge = profile ? (
    profile.isVerified ? (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
        {doctorMessages.header.verified}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
        {doctorMessages.header.pendingReview}
      </span>
    )
  ) : null

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <DocSlotLogo />

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-3 sm:flex">
              <DoctorAvatar
                name={displayName}
                src={profile?.avatarUrl ?? null}
                className="h-9 w-9 text-xs"
              />
              <div className="text-right">
                <p className="max-w-48 truncate text-sm font-semibold text-slate-900">
                  {displayName}
                </p>
                <p className="max-w-48 truncate text-xs text-slate-500">
                  {profileQuery.isPending
                    ? doctorMessages.header.loadingProfile
                    : (specialtyName ?? doctorMessages.header.noSpecialty)}
                </p>
              </div>
              {verificationBadge}
            </div>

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
                {doctorMessages.navigation.signOut}
              </span>
              <span className="sr-only sm:hidden">
                {doctorMessages.navigation.signOut}
              </span>
            </button>

            <button
              type="button"
              aria-label={
                isMenuOpen
                  ? doctorMessages.navigation.closeMenu
                  : doctorMessages.navigation.openMenu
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
          </div>
        </div>

        <div
          id={MOBILE_NAV_ID}
          hidden={!isMenuOpen}
          className="border-t border-slate-200 bg-white lg:hidden"
        >
          <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
            <DoctorNavigation onNavigate={closeMenu} />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-8 px-4 py-8 sm:px-6">
        <aside className="hidden w-64 shrink-0 lg:block">
          <p className="px-3.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            {doctorMessages.navigation.heading}
          </p>
          <div className="mt-3">
            <DoctorNavigation />
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
          {profile && !profile.isVerified && <DoctorVerificationAlert />}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
