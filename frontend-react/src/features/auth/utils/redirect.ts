export const DEFAULT_AUTH_REDIRECT = '/appointments'

export function getSafeRedirect(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return DEFAULT_AUTH_REDIRECT
  }

  if (value.startsWith('/login') || value.startsWith('/register')) {
    return DEFAULT_AUTH_REDIRECT
  }

  return value
}
