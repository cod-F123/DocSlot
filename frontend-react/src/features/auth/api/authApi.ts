import axios from 'axios'
import { apiClient } from '../../../api/client'
import type {
  AccountProfile,
  ApiUser,
  AuthTokens,
  LoginCredentials,
  RegisterData,
  UserRole,
} from '../../../types/auth'

const AUTH_BASE_PATH = '/accounts/api/v1'
const ACCOUNT_ME_PATH = `${AUTH_BASE_PATH}/me/`
const DOCTOR_PROFILE_ME_PATH = '/doctors/api/v1/doctors/me/'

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

export interface UpdateAccountProfilePayload {
  first_name: string
  last_name: string
}

/**
 * The `/me/` serializer does not expose the account role, so a fresh login
 * cannot read it from the profile response. `DoctorProfileMeApiView` is
 * protected by `IsDoctorUser` (`role === 'DOCTOR'`): a doctor receives 200 or
 * 404 (no profile yet), while any other authenticated role receives 403.
 * Only used when no role is already known locally.
 */
export async function detectDoctorRole(): Promise<UserRole> {
  try {
    await apiClient.get<unknown>(DOCTOR_PROFILE_ME_PATH)
    return 'DOCTOR'
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return 'DOCTOR'
    }

    return 'PATIENT'
  }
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
    const { data } = await apiClient.get<ApiUser>(ACCOUNT_ME_PATH)
    return data
  },

  async getAccountProfile(): Promise<AccountProfile> {
    const { data } = await apiClient.get<AccountProfile>(ACCOUNT_ME_PATH)
    return data
  },

  async updateCurrentUser(
    payload: UpdateAccountProfilePayload,
  ): Promise<AccountProfile> {
    const { data } = await apiClient.patch<AccountProfile>(
      ACCOUNT_ME_PATH,
      payload,
    )
    return data
  },
}
