import { Link } from 'react-router-dom'
import { useAuth } from '../../features/auth/context/authContext'
import { getRoleDashboardPath } from '../../features/auth/utils/redirect'
import { messages } from '../../lib/messages'
import { cn } from '../../lib/utils'

const REGISTER_PATH = '/register'

interface GetStartedLinkProps {
  className?: string
  onClick?: () => void
}

export function GetStartedLink({ className, onClick }: GetStartedLinkProps) {
  const { user, isAuthenticated } = useAuth()
  const to = isAuthenticated
    ? getRoleDashboardPath(user?.role)
    : REGISTER_PATH

  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:px-4',
        className,
      )}
    >
      {messages.navigation.getStarted}
    </Link>
  )
}
