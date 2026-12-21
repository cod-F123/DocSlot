import axios from 'axios'
import { apiClient } from '../../../api/client'
import {
  isRecord,
  parseList,
  toOptionalNumber,
  toOptionalString,
} from '../../doctors/api/doctorsApi'
import { parseTimeSlot } from '../../doctors/api/doctorDetailApi'
import type { TimeSlot } from '../../doctors/types'
import type {
  AppointmentBookingPayload,
  AppointmentBookingResponse,
  AppointmentDetail,
  AppointmentPatient,
} from '../types'

/**
 * Confirmed against the backend in this workspace:
 * - Public slot lookup:
 *     GET /scheduling/api/v1/time-slots/?id={slotId}
 *     (`TimeSlotListApiView`, AllowAny, AVAILABLE slots from today onward)
 * - Booking create:
 *     POST /appointments/api/v1/approintments/
 *     (`AppointmentApiViewSet`, IsAuthenticated, payload `time_slot`)
 *     NOTE: `approintments` is the exact router prefix used by the backend.
 * - Appointment detail:
 *     GET /appointments/api/v1/approintments/{tracking_code}/
 */
const TIME_SLOTS_PATH = '/scheduling/api/v1/time-slots/'
const APPOINTMENTS_PATH = '/appointments/api/v1/approintments/'

export function isApiNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404
}

function parseAppointmentBookingResponse(
  value: unknown,
): AppointmentBookingResponse | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  const trackingCode = toOptionalString(value.tracking_code)
  const timeSlotId = toOptionalNumber(value.time_slot)

  if (id === null || trackingCode === null || timeSlotId === null) {
    return null
  }

  return {
    id,
    trackingCode,
    timeSlotId,
    patientNotes:
      typeof value.patient_notes === 'string' ? value.patient_notes : '',
    createdAt: toOptionalString(value.created_at),
  }
}

function parseAppointmentPatient(value: unknown): AppointmentPatient | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  if (id === null) {
    return null
  }

  return {
    id,
    firstName: typeof value.first_name === 'string' ? value.first_name : '',
    lastName: typeof value.last_name === 'string' ? value.last_name : '',
  }
}

function parseAppointmentDetail(value: unknown): AppointmentDetail | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  const trackingCode = toOptionalString(value.tracking_code)

  if (id === null || trackingCode === null) {
    return null
  }

  return {
    id,
    trackingCode,
    patient: parseAppointmentPatient(value.patient),
    timeSlot: parseTimeSlot(value.time_slot),
    status: typeof value.status === 'string' ? value.status : '',
    patientNotes:
      typeof value.patient_notes === 'string' ? value.patient_notes : '',
    cancellationReason:
      typeof value.cancellation_reason === 'string'
        ? value.cancellation_reason
        : '',
    createdAt: toOptionalString(value.created_at),
    updatedAt: toOptionalString(value.updated_at),
  }
}

export async function fetchTimeSlotById(
  slotId: number,
): Promise<TimeSlot | null> {
  const { data } = await apiClient.get<unknown>(TIME_SLOTS_PATH, {
    params: { id: slotId },
  })

  const { items } = parseList(
    data,
    parseTimeSlot,
    'Unexpected response from the scheduling API.',
  )

  return items.find((slot) => slot.id === slotId) ?? null
}

export async function createAppointment(
  payload: AppointmentBookingPayload,
): Promise<AppointmentBookingResponse> {
  const { data } = await apiClient.post<unknown>(APPOINTMENTS_PATH, payload)
  const appointment = parseAppointmentBookingResponse(data)

  if (!appointment) {
    throw new Error('Unexpected response from the appointments API.')
  }

  return appointment
}

export async function fetchAppointmentDetail(
  trackingCode: string,
): Promise<AppointmentDetail> {
  const { data } = await apiClient.get<unknown>(
    `${APPOINTMENTS_PATH}${encodeURIComponent(trackingCode)}/`,
  )
  const appointment = parseAppointmentDetail(data)

  if (!appointment) {
    throw new Error('Unexpected response from the appointments API.')
  }

  return appointment
}
