import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import axios from 'axios'
import { AUTH_UNAUTHORIZED_EVENT } from '../../../lib/authEvents'
import {
  clearStoredUser,
  getStoredUser,
  setStoredUser,
} from '../../../lib/authStorage'
import { queryClient } from '../../../lib/queryClient'
import {
  clearTokens,
  getAccessToken,
  setTokens,
} from '../../../lib/tokenStorage'
import type {
  ApiUser,
  LoginCredentials,
  RegisterData,
  User,
  UserRole,
} from '../../../types/auth'
import { authApi, detectDoctorRole } from '../api/authApi'
import { AuthContext, type AuthContextValue } from './authContext'

function normalizeUser(
  raw: ApiUser,
  storedUser: User | null | undefined,
  role: UserRole,
): User {
  const firstName = raw.first_name || storedUser?.first_name || ''
  const lastName = raw.last_name || storedUser?.last_name || ''
  const fullName = `${firstName} ${lastName}`.trim()

  return {
    id: raw.id ?? storedUser?.id,
    email: raw.email,
    first_name: firstName,
    last_name: lastName,
    full_name: raw.full_name || fullName || storedUser?.full_name,
    role,
  }
}

async function resolveUserRole(
  raw: ApiUser,
  storedUser: User | null,
): Promise<UserRole> {
  if (raw.role) {
    return raw.role
  }

  if (
    storedUser &&
    storedUser.email.toLowerCase() === raw.email.toLowerCase()
  ) {
    return storedUser.role
  }

  return detectDoctorRole()
}

function buildFallbackUser(email: string, storedUser: User | null): User {
  if (
    storedUser &&
    storedUser.email.toLowerCase() === email.trim().toLowerCase()
  ) {
    return storedUser
  }

  return {
    email,
    first_name: '',
    last_name: '',
    full_name: '',
    role: storedUser?.role ?? 'PATIENT',
  }
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const logout = useCallback(() => {
    clearTokens()
    clearStoredUser()
    setUser(null)
    queryClient.clear()
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    const response = await authApi.login(credentials)
    setTokens({ access: response.access, refresh: response.refresh })

    let profile: ApiUser | undefined = response.user

    if (!profile) {
      try {
        profile = await authApi.getCurrentUser()
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          clearTokens()
          throw error
        }
      }
    }

    const storedUser = getStoredUser()
    let normalizedUser: User

    if (profile) {
      const role = await resolveUserRole(profile, storedUser)
      normalizedUser = normalizeUser(profile, storedUser, role)
    } else {
      normalizedUser = buildFallbackUser(credentials.email, storedUser)
    }

    setStoredUser(normalizedUser)
    setUser(normalizedUser)
  }, [])

  const register = useCallback(
    async (data: RegisterData) => {
      await authApi.register(data)
      setStoredUser({
        email: data.email,
        first_name: data.first_name,
        last_name: data.last_name,
        full_name: `${data.first_name} ${data.last_name}`.trim(),
        role: data.role,
      })

      try {
        await login({ email: data.email, password: data.password })
      } catch (error) {
        clearStoredUser()
        throw error
      }
    },
    [login],
  )

  useEffect(() => {
    let isActive = true

    const restoreSession = async () => {
      if (!getAccessToken()) {
        if (isActive) {
          setIsLoading(false)
        }
        return
      }

      try {
        const profile = await authApi.getCurrentUser()
        const storedUser = getStoredUser()
        const role = await resolveUserRole(profile, storedUser)

        if (isActive) {
          const normalizedUser = normalizeUser(profile, storedUser, role)
          setStoredUser(normalizedUser)
          setUser(normalizedUser)
        }
      } catch (error) {
        const isUnauthorized =
          axios.isAxiosError(error) && error.response?.status === 401

        if (isUnauthorized || !getAccessToken()) {
          clearTokens()
          clearStoredUser()
          if (isActive) {
            setUser(null)
          }
        } else {
          const storedUser = getStoredUser()
          if (isActive && storedUser) {
            setUser(storedUser)
          }
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    void restoreSession()

    return () => {
      isActive = false
    }
  }, [])

  const refreshUser = useCallback(async () => {
    const profile = await authApi.getCurrentUser()
    const storedUser = getStoredUser()
    const role = await resolveUserRole(profile, storedUser)
    const normalizedUser = normalizeUser(profile, storedUser, role)

    setStoredUser(normalizedUser)
    setUser(normalizedUser)

    return normalizedUser
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const handleUnauthorized = () => {
      clearStoredUser()
      setUser(null)
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () =>
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      login,
      register,
      refreshUser,
      logout,
    }),
    [user, isLoading, login, register, refreshUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
