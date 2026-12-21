import axios from 'axios'

function extractMessages(value: unknown): string[] {
  if (typeof value === 'string') {
    return value.trim() ? [value] : []
  }

  if (Array.isArray(value)) {
    return value.flatMap(extractMessages)
  }

  return []
}

export function getApiFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError(error)) {
    return {}
  }

  const data: unknown = error.response?.data
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {}
  }

  const fieldErrors: Record<string, string> = {}

  for (const [field, value] of Object.entries(data as Record<string, unknown>)) {
    const message = extractMessages(value).join(' ')
    if (message) {
      fieldErrors[field] = message
    }
  }

  return fieldErrors
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data

    if (
      typeof data === 'string' &&
      data.trim() &&
      !data.trim().startsWith('<')
    ) {
      return data
    }

    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const record = data as Record<string, unknown>
      const detail = extractMessages(record.detail).join(' ')
      if (detail) {
        return detail
      }

      const messages = Object.values(record).flatMap(extractMessages)
      if (messages.length > 0) {
        return messages.join(' ')
      }
    }

    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.'
    }

    if (!error.response) {
      return 'Unable to reach the server. Please check your connection and try again.'
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
