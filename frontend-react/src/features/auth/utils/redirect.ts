import type { UserRole } from '../../../types/auth'

export const DEFAULT_AUTH_REDIRECT = '/appointments'

export const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  PATIENT: '/dashboard',
  DOCTOR: '/doctor/dashboard',
}

export function getRoleDashboardPath(role: UserRole | undefined): string {
  return role === 'DOCTOR'
    ? ROLE_DASHBOARD_PATHS.DOCTOR
    : ROLE_DASHBOARD_PATHS.PATIENT
}

export function getSafeRedirect(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return DEFAULT_AUTH_REDIRECT
  }

  if (value.startsWith('/login') || value.startsWith('/register')) {
    return DEFAULT_AUTH_REDIRECT
  }

  return value
}
