import { NavLink } from 'react-router-dom'
import { CalendarDays, LayoutDashboard, UserRound } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { focusRing } from '../../doctors/components/doctorStyles'
import { dashboardMessages } from '../dashboardMessages'

const navItems = [
  {
    to: '/dashboard',
    label: dashboardMessages.navigation.overview,
    icon: LayoutDashboard,
  },
  {
    to: '/appointments',
    label: dashboardMessages.navigation.appointments,
    icon: CalendarDays,
  },
  {
    to: '/account/profile',
    label: dashboardMessages.navigation.profile,
    icon: UserRound,
  },
] as const

interface AccountNavigationProps {
  onNavigate?: () => void
}

export function AccountNavigation({ onNavigate }: AccountNavigationProps) {
  return (
    <nav
      aria-label={dashboardMessages.navigation.label}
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
