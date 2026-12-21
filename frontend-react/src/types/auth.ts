export type UserRole = 'PATIENT' | 'DOCTOR'

export interface User {
  id?: number | string
  email: string
  first_name: string
  last_name: string
  full_name?: string
  role: UserRole
}

export interface ApiUser {
  id?: number | string
  email: string
  first_name?: string
  last_name?: string
  full_name?: string
  role?: UserRole
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  first_name: string
  last_name: string
  role: UserRole
}
