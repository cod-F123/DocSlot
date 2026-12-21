import { Link } from 'react-router-dom'
import { Stethoscope } from 'lucide-react'
import { cn } from '../../lib/utils'
import { focusRing } from './landingContent'

interface DocSlotLogoProps {
  className?: string
  variant?: 'default' | 'light'
}

export function DocSlotLogo({
  className,
  variant = 'default',
}: DocSlotLogoProps) {
  const isLight = variant === 'light'

  return (
    <Link
      to="/"
      aria-label="DocSlot home"
      className={cn(
        'inline-flex items-center gap-2.5 rounded-lg',
        focusRing,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-xl shadow-sm',
          isLight ? 'bg-white text-blue-700' : 'bg-blue-600 text-white',
        )}
      >
        <Stethoscope className="h-5 w-5" />
      </span>
      <span
        className={cn(
          'text-lg font-semibold tracking-tight',
          isLight ? 'text-white' : 'text-slate-900',
        )}
      >
        Doc<span className={isLight ? 'text-blue-200' : 'text-blue-600'}>Slot</span>
      </span>
    </Link>
  )
}
