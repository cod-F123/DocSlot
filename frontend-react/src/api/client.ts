import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios'
import { notifyAuthUnauthorized } from '../lib/authEvents'
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '../lib/tokenStorage'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/'

const AUTH_ENDPOINTS = [
  '/accounts/api/v1/token/',
  '/accounts/api/v1/token/refresh/',
  '/accounts/api/v1/register/',
]

const REFRESH_ENDPOINT = '/accounts/api/v1/token/refresh/'

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

let refreshPromise: Promise<string> | null = null

function isAuthEndpoint(url?: string): boolean {
  if (!url) {
    return false
  }

  return AUTH_ENDPOINTS.some((endpoint) => url.includes(endpoint))
}

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh = getRefreshToken()
      if (!refresh) {
        throw new Error('No refresh token available.')
      }

      const { data } = await refreshClient.post<{
        access: string
        refresh?: string
      }>(REFRESH_ENDPOINT, { refresh })

      setTokens({ access: data.access, refresh: data.refresh })
      return data.access
    })().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      const accessToken = await refreshAccessToken()
      originalRequest.headers.Authorization = `Bearer ${accessToken}`
      return apiClient(originalRequest)
    } catch (refreshError) {
      clearTokens()
      notifyAuthUnauthorized()
      return Promise.reject(refreshError)
    }
  },
)
