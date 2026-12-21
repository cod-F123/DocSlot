import { Loader2 } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { authMessages } from '../authMessages'

interface AuthLoadingScreenProps {
  fullScreen?: boolean
}

export function AuthLoadingScreen({
  fullScreen = false,
}: AuthLoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center bg-slate-50',
        fullScreen ? 'min-h-screen' : 'min-h-[50vh]',
      )}
    >
      <Loader2
        className="h-6 w-6 animate-spin text-blue-600"
        aria-hidden="true"
      />
      <span className="sr-only">{authMessages.common.checkingSession}</span>
    </div>
  )
}
