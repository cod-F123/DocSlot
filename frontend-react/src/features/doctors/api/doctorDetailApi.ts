import axios from 'axios'
import { apiClient } from '../../../api/client'
import type {
  DoctorDetail,
  TimeSlot,
  TimeSlotStatus,
} from '../types'
import {
  isRecord,
  parseList,
  parseSpecialty,
  toOptionalNumber,
  toOptionalString,
} from './doctorsApi'

/**
 * Public doctor profile and scheduling endpoints.
 *
 * Confirmed against the backend in this workspace:
 * - GET /doctors/api/v1/doctors/{id}/
 *     -> `DoctorPublicApiViewSet` (AllowAny, verified doctors only)
 * - GET /scheduling/api/v1/time-slots/?doctor={id}
 *     -> `TimeSlotListApiView` (AllowAny, AVAILABLE slots from today onward,
 *        paginated; supports `doctor` and `date` filters)
 */
const DOCTORS_PATH = '/doctors/api/v1/doctors'
const TIME_SLOTS_PATH = '/scheduling/api/v1/time-slots/'

/** Safety cap when walking paginated slot results. */
const SLOT_PAGE_LIMIT = 20

const TIME_SLOT_STATUSES: readonly TimeSlotStatus[] = [
  'AVAILABLE',
  'PENDING',
  'BOOKED',
  'CANCELLED',
]

function parseTimeSlotStatus(value: unknown): TimeSlotStatus {
  if (
    typeof value === 'string' &&
    TIME_SLOT_STATUSES.includes(value as TimeSlotStatus)
  ) {
    return value as TimeSlotStatus
  }

  return 'CANCELLED'
}

/**
 * The public viewset filters on `is_verified=True` and the serializer omits
 * the flag, so any profile returned here is admin-verified.
 */
const PUBLIC_PROFILE_IS_VERIFIED = true

function parseDoctorDetail(value: unknown): DoctorDetail | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  if (id === null) {
    return null
  }

  return {
    id,
    name: typeof value.full_name === 'string' ? value.full_name.trim() : '',
    email: toOptionalString(value.email),
    specialty: parseSpecialty(value.specialty),
    bio: typeof value.bio === 'string' ? value.bio.trim() : '',
    consultationFee: toOptionalNumber(value.consultation_fee),
    avatarUrl: toOptionalString(value.avatar),
    isVerified: PUBLIC_PROFILE_IS_VERIFIED,
    medicalLicenseNumber: toOptionalString(value.medical_license_number),
  }
}

export function parseTimeSlot(value: unknown): TimeSlot | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  const date = toOptionalString(value.date)
  const startTime = toOptionalString(value.start_time)
  const endTime = toOptionalString(value.end_time)

  if (id === null || date === null || startTime === null || endTime === null) {
    return null
  }

  return {
    id,
    doctorId: toOptionalNumber(value.doctor),
    date,
    startTime,
    endTime,
    status: parseTimeSlotStatus(value.status),
    lockedUntil: toOptionalString(value.locked_until),
    createdAt: toOptionalString(value.created_at),
  }
}

export async function fetchDoctorDetail(
  doctorId: number,
): Promise<DoctorDetail> {
  const { data } = await apiClient.get<unknown>(
    `${DOCTORS_PATH}/${doctorId}/`,
  )

  const doctor = parseDoctorDetail(data)
  if (!doctor) {
    throw new Error('Unexpected response from the doctor profile API.')
  }

  return doctor
}

/**
 * Fetches all upcoming AVAILABLE slots for a doctor. The backend paginates
 * this endpoint, so `next` pages are followed up to a safety cap.
 */
export async function fetchDoctorSlots(
  doctorId: number,
): Promise<TimeSlot[]> {
  const slots: TimeSlot[] = []
  let page = 1

  while (page <= SLOT_PAGE_LIMIT) {
    const { data } = await apiClient.get<unknown>(TIME_SLOTS_PATH, {
      params: {
        doctor: doctorId,
        ...(page > 1 ? { page } : {}),
      },
    })

    const { items, next } = parseList(
      data,
      parseTimeSlot,
      'Unexpected response from the scheduling API.',
    )
    slots.push(...items)

    if (!next) {
      break
    }

    page += 1
  }

  slots.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime),
  )

  return slots
}

export function isDoctorNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404
}
