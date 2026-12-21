export const AUTH_UNAUTHORIZED_EVENT = 'docslot:auth-unauthorized'

export function notifyAuthUnauthorized(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
  }
}
