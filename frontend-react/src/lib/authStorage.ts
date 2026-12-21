import type { User } from '../types/auth'
import { getLocalStorage } from './storage'

const USER_KEY = 'docslot.user'
const REMEMBERED_EMAIL_KEY = 'docslot.remembered_email'

export function getStoredUser(): User | null {
  const raw = getLocalStorage()?.getItem(USER_KEY)
  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as Partial<User>
    if (typeof parsed.email !== 'string') {
      return null
    }

    return {
      id: parsed.id,
      email: parsed.email,
      first_name: parsed.first_name ?? '',
      last_name: parsed.last_name ?? '',
      full_name: parsed.full_name,
      role: parsed.role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT',
    }
  } catch {
    return null
  }
}

export function setStoredUser(user: User): void {
  getLocalStorage()?.setItem(USER_KEY, JSON.stringify(user))
}

export function clearStoredUser(): void {
  getLocalStorage()?.removeItem(USER_KEY)
}

export function getRememberedEmail(): string {
  return getLocalStorage()?.getItem(REMEMBERED_EMAIL_KEY) ?? ''
}

export function setRememberedEmail(email: string | null): void {
  const storage = getLocalStorage()
  if (!storage) {
    return
  }

  if (email) {
    storage.setItem(REMEMBERED_EMAIL_KEY, email)
  } else {
    storage.removeItem(REMEMBERED_EMAIL_KEY)
  }
}
