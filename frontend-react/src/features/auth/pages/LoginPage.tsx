import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { authMessages } from '../authMessages'
import { AuthLayout } from '../components/AuthLayout'
import { AuthLoadingScreen } from '../components/AuthLoadingScreen'
import { LoginForm } from '../components/LoginForm'
import { useAuth } from '../context/authContext'
import { getSafeRedirect } from '../utils/redirect'

export function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const stateFrom = (location.state as { from?: string } | null)?.from
  const redirectTo = getSafeRedirect(searchParams.get('redirect') ?? stateFrom)

  if (isLoading) {
    return <AuthLoadingScreen fullScreen />
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  return (
    <AuthLayout
      title={authMessages.login.title}
      subtitle={authMessages.login.subtitle}
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthLayout>
  )
}
