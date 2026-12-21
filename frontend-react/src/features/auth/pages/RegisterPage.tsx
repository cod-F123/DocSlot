import { Navigate, useLocation, useSearchParams } from 'react-router-dom'
import type { UserRole } from '../../../types/auth'
import { authMessages } from '../authMessages'
import { AuthLayout } from '../components/AuthLayout'
import { AuthLoadingScreen } from '../components/AuthLoadingScreen'
import { RegisterForm } from '../components/RegisterForm'
import { useAuth } from '../context/authContext'
import { getSafeRedirect } from '../utils/redirect'

export function RegisterPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const roleParam = searchParams.get('role')?.toLowerCase()
  const initialRole: UserRole = roleParam === 'doctor' ? 'DOCTOR' : 'PATIENT'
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
      title={authMessages.register.title}
      subtitle={authMessages.register.subtitle}
    >
      <RegisterForm initialRole={initialRole} redirectTo={redirectTo} />
    </AuthLayout>
  )
}
