import { apiClient } from '../../../api/client'
import type {
  ApiUser,
  AuthTokens,
  LoginCredentials,
  RegisterData,
  UserRole,
} from '../../../types/auth'

const AUTH_BASE_PATH = '/accounts/api/v1'

export interface LoginResponse extends AuthTokens {
  user?: ApiUser
}

export interface RegisterResponse {
  email?: string
  role?: UserRole
  access?: string
  refresh?: string
  user?: ApiUser
}

interface RegisterPayload {
  email: string
  password: string
  password2: string
  first_name: string
  last_name: string
  role: UserRole
}

export const authApi = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>(
      `${AUTH_BASE_PATH}/token/`,
      credentials,
    )
    return data
  },

  async register(data: RegisterData): Promise<RegisterResponse> {
    const payload: RegisterPayload = {
      email: data.email,
      password: data.password,
      password2: data.password,
      first_name: data.first_name,
      last_name: data.last_name,
      role: data.role,
    }

    const { data: response } = await apiClient.post<RegisterResponse>(
      `${AUTH_BASE_PATH}/register/`,
      payload,
    )
    return response
  },

  async getCurrentUser(): Promise<ApiUser> {
    const { data } = await apiClient.get<ApiUser>(
      `${AUTH_BASE_PATH}/me/`,
    )
    return data
  },
}
