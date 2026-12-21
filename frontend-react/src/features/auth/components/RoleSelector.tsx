import { CheckCircle2, Stethoscope, UserRound } from 'lucide-react'
import type { UserRole } from '../../../types/auth'
import { cn } from '../../../lib/utils'
import { authMessages } from '../authMessages'
import { errorTextClassName } from './formStyles'

interface RoleSelectorProps {
  value: UserRole
  onChange: (role: UserRole) => void
  error?: string
}

const roleOptions: {
  value: UserRole
  icon: typeof UserRound
  iconClassName: string
}[] = [
  {
    value: 'PATIENT',
    icon: UserRound,
    iconClassName: 'bg-blue-50 text-blue-600',
  },
  {
    value: 'DOCTOR',
    icon: Stethoscope,
    iconClassName: 'bg-emerald-50 text-emerald-600',
  },
]

export function RoleSelector({ value, onChange, error }: RoleSelectorProps) {
  return (
    <div>
      <div
        role="radiogroup"
        aria-labelledby="role-label"
        aria-describedby={error ? 'role-error' : undefined}
        className="grid gap-3 sm:grid-cols-2"
      >
        {roleOptions.map((option) => {
          const isSelected = value === option.value
          const copy = authMessages.register.roles[option.value]
          const Icon = option.icon

          return (
            <label
              key={option.value}
              className={cn(
                'relative flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-500 has-[:focus-visible]:ring-offset-2',
                isSelected
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/40',
              )}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                  option.iconClassName,
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-slate-900">
                  {copy.title}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-600">
                  {copy.description}
                </span>
              </span>
              {isSelected && (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-blue-600"
                  aria-hidden="true"
                />
              )}
            </label>
          )
        })}
      </div>
      {error && (
        <p id="role-error" className={errorTextClassName}>
          {error}
        </p>
      )}
    </div>
  )
}
