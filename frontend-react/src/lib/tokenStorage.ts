import { getLocalStorage } from './storage'

const ACCESS_TOKEN_KEY = 'docslot.access_token'
const REFRESH_TOKEN_KEY = 'docslot.refresh_token'

export function getAccessToken(): string | null {
  return getLocalStorage()?.getItem(ACCESS_TOKEN_KEY) ?? null
}

export function getRefreshToken(): string | null {
  return getLocalStorage()?.getItem(REFRESH_TOKEN_KEY) ?? null
}

export function setTokens(tokens: { access: string; refresh?: string }): void {
  const storage = getLocalStorage()
  if (!storage) {
    return
  }

  storage.setItem(ACCESS_TOKEN_KEY, tokens.access)
  if (tokens.refresh) {
    storage.setItem(REFRESH_TOKEN_KEY, tokens.refresh)
  }
}

export function clearTokens(): void {
  const storage = getLocalStorage()
  if (!storage) {
    return
  }

  storage.removeItem(ACCESS_TOKEN_KEY)
  storage.removeItem(REFRESH_TOKEN_KEY)
}
