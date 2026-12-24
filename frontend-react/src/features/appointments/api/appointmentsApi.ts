import axios from 'axios'
import { apiClient } from '../../../api/client'
import {
  isRecord,
  parseList,
  toOptionalNumber,
  toOptionalString,
} from '../../doctors/api/doctorsApi'
import {
  fetchDoctorDetail,
  parseTimeSlot,
} from '../../doctors/api/doctorDetailApi'
import type { Doctor, TimeSlot } from '../../doctors/types'
import type {
  AppointmentBookingPayload,
  AppointmentBookingResponse,
  AppointmentDetail,
  AppointmentPatient,
  AppointmentStatus,
  PatientAppointment,
  PatientAppointmentList,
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

/** Safety cap when walking paginated appointment results. */
const APPOINTMENT_PAGE_LIMIT = 20

const APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'CANCELLED_PATIENT',
  'CANCELLED_DOCTOR',
  'NO_SHOW',
]

export function isApiNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404
}

export function parseAppointmentStatus(
  value: unknown,
): AppointmentStatus | null {
  if (
    typeof value === 'string' &&
    APPOINTMENT_STATUSES.includes(value as AppointmentStatus)
  ) {
    return value as AppointmentStatus
  }

  return null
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

export function parseAppointmentPatient(
  value: unknown,
): AppointmentPatient | null {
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

interface PatientAppointmentRow {
  id: number
  trackingCode: string
  status: AppointmentStatus | null
  timeSlot: TimeSlot
  createdAt: string | null
  updatedAt: string | null
}

function parsePatientAppointmentRow(
  value: unknown,
): PatientAppointmentRow | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  const trackingCode = toOptionalString(value.tracking_code)
  const timeSlot = parseTimeSlot(value.time_slot)

  if (id === null || trackingCode === null || timeSlot === null) {
    return null
  }

  return {
    id,
    trackingCode,
    status: parseAppointmentStatus(value.status),
    timeSlot,
    createdAt: toOptionalString(value.created_at),
    updatedAt: toOptionalString(value.updated_at),
  }
}

async function fetchAllPatientAppointmentRows(): Promise<{
  rows: PatientAppointmentRow[]
  count: number
  isComplete: boolean
}> {
  const rows: PatientAppointmentRow[] = []
  let count = 0
  let page = 1
  let reachedLastPage = false

  while (page <= APPOINTMENT_PAGE_LIMIT) {
    const { data } = await apiClient.get<unknown>(
      APPOINTMENTS_PATH,
      page > 1 ? { params: { page } } : undefined,
    )

    const parsed = parseList(
      data,
      parsePatientAppointmentRow,
      'Unexpected response from the appointments API.',
    )
    rows.push(...parsed.items)
    count = parsed.count

    if (!parsed.next) {
      reachedLastPage = true
      break
    }

    page += 1
  }

  return {
    rows,
    count,
    // Only treat the data as complete when every page was fetched and every
    // row the backend counted was parsed.
    isComplete: reachedLastPage && rows.length === count,
  }
}

async function fetchDoctorsByIds(ids: number[]): Promise<Map<number, Doctor>> {
  const doctors = await Promise.all(
    ids.map(async (id) => {
      try {
        return await fetchDoctorDetail(id)
      } catch {
        // A doctor may no longer be publicly listed; keep the appointment and
        // fall back to a neutral doctor label in the UI.
        return null
      }
    }),
  )

  const map = new Map<number, Doctor>()
  for (const doctor of doctors) {
    if (doctor) {
      map.set(doctor.id, doctor)
    }
  }

  return map
}

/**
 * Fetches the signed-in user's appointments.
 *
 * Confirmed against the backend in this workspace:
 * - GET /appointments/api/v1/approintments/
 *     (`AppointmentApiViewSet`, IsAuthenticated + IsAppointmentPatientOrDoctor)
 *     The queryset is scoped server-side to `patient=request.user` unless the
 *     user has a doctor profile. No filter/order query params are supported,
 *     so all pages are walked and classified client-side.
 * - GET /doctors/api/v1/doctors/{id}/ for doctor name, specialty and fee.
 */
export async function fetchPatientAppointments(): Promise<PatientAppointmentList> {
  const { rows, count, isComplete } = await fetchAllPatientAppointmentRows()

  const doctorIds = Array.from(
    new Set(
      rows
        .map((row) => row.timeSlot.doctorId)
        .filter((id): id is number => id !== null),
    ),
  )
  const doctors = await fetchDoctorsByIds(doctorIds)

  const items: PatientAppointment[] = rows.map((row) => ({
    ...row,
    doctor:
      row.timeSlot.doctorId !== null
        ? (doctors.get(row.timeSlot.doctorId) ?? null)
        : null,
  }))

  return { items, count, isComplete }
}
