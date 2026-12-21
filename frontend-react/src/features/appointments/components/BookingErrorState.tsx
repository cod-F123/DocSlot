import { AlertTriangle, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '../../../lib/utils'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from '../../doctors/components/doctorStyles'

export interface BookingErrorAction {
  label: string
  to?: string
  onClick?: () => void
  variant?: 'primary' | 'secondary'
}

interface BookingErrorStateProps {
  title: string
  message: string
  tone?: 'error' | 'warning'
  headingLevel?: 'h1' | 'h2'
  actions?: BookingErrorAction[]
}

export function BookingErrorState({
  title,
  message,
  tone = 'error',
  headingLevel = 'h2',
  actions = [],
}: BookingErrorStateProps) {
  const isWarning = tone === 'warning'
  const Heading = headingLevel

  return (
    <div
      role="alert"
      className={cn(
        'rounded-2xl border p-5 sm:p-6',
        isWarning
          ? 'border-amber-200 bg-amber-50'
          : 'border-rose-200 bg-rose-50',
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            isWarning
              ? 'bg-amber-100 text-amber-700'
              : 'bg-rose-100 text-rose-700',
          )}
        >
          {isWarning ? (
            <Info className="h-5 w-5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          )}
        </span>

        <div className="min-w-0">
          <Heading
            className={cn(
              'text-base font-semibold',
              isWarning ? 'text-amber-900' : 'text-rose-900',
            )}
          >
            {title}
          </Heading>
          <p
            className={cn(
              'mt-1 text-sm leading-6',
              isWarning ? 'text-amber-800' : 'text-rose-800',
            )}
          >
            {message}
          </p>

          {actions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {actions.map((action) => {
                const className =
                  action.variant === 'primary'
                    ? primaryButtonClassName
                    : secondaryButtonClassName

                if (action.to) {
                  return (
                    <Link
                      key={action.label}
                      to={action.to}
                      className={className}
                    >
                      {action.label}
                    </Link>
                  )
                }

                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className={className}
                  >
                    {action.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
