import axios from 'axios'
import { getApiErrorMessage, getApiFieldErrors } from '../../../api/errors'
import { appointmentsMessages } from '../appointmentsMessages'

export type BookingErrorKind =
  | 'slot-conflict'
  | 'authentication'
  | 'validation'
  | 'forbidden'
  | 'not-found'
  | 'ambiguous'
  | 'unknown'

export interface BookingErrorInfo {
  kind: BookingErrorKind
  message: string
}

const bookingErrors = appointmentsMessages.confirmation.errors

export function classifyBookingError(error: unknown): BookingErrorInfo {
  const fieldErrors = getApiFieldErrors(error)
  if (fieldErrors.time_slot) {
    const message = fieldErrors.time_slot

    if (/past/i.test(message)) {
      return { kind: 'validation', message }
    }

    if (/invalid pk|does not exist/i.test(message)) {
      return { kind: 'slot-conflict', message: bookingErrors.slotUnavailable }
    }

    return { kind: 'slot-conflict', message }
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status

    if (status === 401) {
      return {
        kind: 'authentication',
        message: bookingErrors.authentication,
      }
    }
    if (status === 403) {
      return {
        kind: 'forbidden',
        message: bookingErrors.forbidden,
      }
    }
    if (status === 404) {
      return {
        kind: 'not-found',
        message: bookingErrors.notFound,
      }
    }
    if (status === 409) {
      return {
        kind: 'slot-conflict',
        message: getApiErrorMessage(error, bookingErrors.slotUnavailable),
      }
    }
    if (status === 400) {
      return {
        kind: 'validation',
        message: getApiErrorMessage(error, bookingErrors.validation),
      }
    }
    if (status !== undefined && status >= 400 && status < 500) {
      return {
        kind: 'validation',
        message: getApiErrorMessage(error, bookingErrors.validation),
      }
    }
    if (!error.response || (status !== undefined && status >= 500)) {
      return {
        kind: 'ambiguous',
        message: bookingErrors.ambiguous,
      }
    }
  }

  return {
    kind: 'ambiguous',
    message: bookingErrors.ambiguous,
  }
}
