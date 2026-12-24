import axios from 'axios'
import { apiClient } from '../../../api/client'
import {
  parseAppointmentPatient,
  parseAppointmentStatus,
} from '../../appointments/api/appointmentsApi'
import type {
  AppointmentPatient,
  AppointmentStatus,
} from '../../appointments/types'
import { fetchDoctorSlots, parseTimeSlot } from '../../doctors/api/doctorDetailApi'
import {
  isRecord,
  parseList,
  parseSpecialty,
  toOptionalNumber,
  toOptionalString,
} from '../../doctors/api/doctorsApi'
import type { TimeSlot } from '../../doctors/types'
import type {
  CreateDoctorProfilePayload,
  CreateDoctorSchedulePayload,
  DoctorAppointment,
  DoctorAppointmentList,
  DoctorProfile,
  DoctorSchedule,
  DoctorScheduleList,
  ToggleDoctorSchedulePayload,
  UpdateDoctorProfilePayload,
} from '../types'

/**
 * Doctor workspace endpoints.
 *
 * Confirmed against the backend in this workspace:
 * - Doctor profile (retrieve / partial update):
 *     GET/PATCH /doctors/api/v1/doctors/me/
 *     (`DoctorProfileMeApiView`, IsAuthenticated + IsDoctorUser)
 * - Doctor appointments:
 *     GET /appointments/api/v1/approintments/
 *     (`AppointmentApiViewSet`, scoped to the doctor's profile)
 *     The list serializer omits patient details, so each appointment detail
 *     (`GET /appointments/api/v1/approintments/{tracking_code}/`) is fetched.
 * - Weekly working hours:
 *     GET /scheduling/api/v1/doctor-schedules/
 *     (`DoctorScheduleApiViewSet`, IsAuthenticated + IsDoctorUser)
 * - Public available slots for the doctor:
 *     GET /scheduling/api/v1/time-slots/?doctor={doctorProfileId}
 *     (`TimeSlotListApiView`, AllowAny, AVAILABLE slots from today onward)
 */
const DOCTOR_PROFILE_ME_PATH = '/doctors/api/v1/doctors/me/'
const APPOINTMENTS_PATH = '/appointments/api/v1/approintments/'
const DOCTOR_SCHEDULES_PATH = '/scheduling/api/v1/doctor-schedules/'

const APPOINTMENT_PAGE_LIMIT = 20
const SCHEDULE_PAGE_LIMIT = 20
const DETAIL_FETCH_CONCURRENCY = 6

/**
 * `DoctorProfileApplySerializer` exposes `avatar` as a Django `ImageField`,
 * so uploads must be sent as `multipart/form-data`. The axios instance
 * defaults to JSON, which would serialize a `FormData` body into JSON, so the
 * multipart content type is set explicitly per request.
 */
const MULTIPART_HEADERS = { 'Content-Type': 'multipart/form-data' }

export function isDoctorProfileNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404
}

function parseDoctorProfile(value: unknown): DoctorProfile | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  if (id === null) {
    return null
  }

  return {
    id,
    specialty: parseSpecialty(value.specialty),
    medicalLicenseNumber:
      typeof value.medical_license_number === 'string'
        ? value.medical_license_number
        : '',
    consultationFee: toOptionalNumber(value.consultation_fee),
    bio: typeof value.bio === 'string' ? value.bio : '',
    avatarUrl: toOptionalString(value.avatar),
    isVerified: value.is_verified === true,
    createdAt: toOptionalString(value.created_at),
  }
}

interface DoctorProfileFormPayload {
  specialty_id?: number
  medical_license_number?: string
  consultation_fee?: string
  bio?: string
  avatar?: File | null
}

function buildDoctorProfileFormData(
  payload: DoctorProfileFormPayload,
): FormData {
  const formData = new FormData()

  if (payload.specialty_id !== undefined) {
    formData.append('specialty_id', String(payload.specialty_id))
  }
  if (payload.medical_license_number !== undefined) {
    formData.append('medical_license_number', payload.medical_license_number)
  }
  if (payload.consultation_fee !== undefined) {
    formData.append('consultation_fee', payload.consultation_fee)
  }
  if (payload.bio !== undefined) {
    formData.append('bio', payload.bio)
  }
  // Only append the avatar when a new file was selected so updates keep the
  // existing image untouched.
  if (payload.avatar) {
    formData.append('avatar', payload.avatar)
  }

  return formData
}

/**
 * Returns `null` when the signed-in doctor has no profile yet (404). This is
 * an expected state for brand-new doctors and drives the onboarding form.
 */
export async function fetchDoctorProfile(): Promise<DoctorProfile | null> {
  try {
    const { data } = await apiClient.get<unknown>(DOCTOR_PROFILE_ME_PATH)
    const profile = parseDoctorProfile(data)

    if (!profile) {
      throw new Error('Unexpected response from the doctor profile API.')
    }

    return profile
  } catch (error) {
    if (isDoctorProfileNotFoundError(error)) {
      return null
    }

    throw error
  }
}

export async function createDoctorProfile(
  payload: CreateDoctorProfilePayload,
): Promise<DoctorProfile> {
  const { data } = await apiClient.post<unknown>(
    DOCTOR_PROFILE_ME_PATH,
    buildDoctorProfileFormData(payload),
    { headers: MULTIPART_HEADERS },
  )
  const profile = parseDoctorProfile(data)

  if (!profile) {
    throw new Error('Unexpected response from the doctor profile API.')
  }

  return profile
}

export async function updateDoctorProfile(
  payload: UpdateDoctorProfilePayload,
): Promise<DoctorProfile> {
  const { data } = await apiClient.patch<unknown>(
    DOCTOR_PROFILE_ME_PATH,
    buildDoctorProfileFormData(payload),
    { headers: MULTIPART_HEADERS },
  )
  const profile = parseDoctorProfile(data)

  if (!profile) {
    throw new Error('Unexpected response from the doctor profile API.')
  }

  return profile
}

interface DoctorAppointmentRow {
  id: number
  trackingCode: string
  status: AppointmentStatus | null
  timeSlot: TimeSlot
  createdAt: string | null
  updatedAt: string | null
}

interface DoctorAppointmentDetail {
  id: number
  trackingCode: string
  patient: AppointmentPatient | null
  timeSlot: TimeSlot | null
  status: AppointmentStatus | null
  patientNotes: string
  cancellationReason: string
  createdAt: string | null
  updatedAt: string | null
}

function parseDoctorAppointmentRow(
  value: unknown,
): DoctorAppointmentRow | null {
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

function parseDoctorAppointmentDetail(
  value: unknown,
): DoctorAppointmentDetail | null {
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
    status: parseAppointmentStatus(value.status),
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

async function fetchDoctorAppointmentDetail(
  trackingCode: string,
): Promise<DoctorAppointmentDetail | null> {
  try {
    const { data } = await apiClient.get<unknown>(
      `${APPOINTMENTS_PATH}${encodeURIComponent(trackingCode)}/`,
    )
    return parseDoctorAppointmentDetail(data)
  } catch {
    // Keep the appointment row even if its detail cannot be retrieved; the
    // patient label falls back to a neutral placeholder.
    return null
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let nextIndex = 0

  async function worker() {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex
      nextIndex += 1
      results[currentIndex] = await mapper(items[currentIndex])
    }
  }

  const workerCount = Math.min(limit, items.length)
  await Promise.all(Array.from({ length: workerCount }, () => worker()))
  return results
}

async function fetchAllDoctorAppointmentRows(): Promise<{
  rows: DoctorAppointmentRow[]
  count: number
  isComplete: boolean
}> {
  const rows: DoctorAppointmentRow[] = []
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
      parseDoctorAppointmentRow,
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
    isComplete: reachedLastPage && rows.length === count,
  }
}

export async function fetchDoctorAppointments(): Promise<DoctorAppointmentList> {
  const { rows, count, isComplete } = await fetchAllDoctorAppointmentRows()

  const details = await mapWithConcurrency(
    rows,
    DETAIL_FETCH_CONCURRENCY,
    (row) => fetchDoctorAppointmentDetail(row.trackingCode),
  )

  const items: DoctorAppointment[] = rows.map((row, index) => {
    const detail = details[index]

    return {
      id: row.id,
      trackingCode: row.trackingCode,
      patient: detail?.patient ?? null,
      timeSlot: detail?.timeSlot ?? row.timeSlot,
      status: detail?.status ?? row.status,
      patientNotes: detail?.patientNotes ?? '',
      cancellationReason: detail?.cancellationReason ?? '',
      createdAt: detail?.createdAt ?? row.createdAt,
      updatedAt: detail?.updatedAt ?? row.updatedAt,
    }
  })

  return { items, count, isComplete }
}

function parseDoctorScheduleEntry(value: unknown): DoctorSchedule | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  const dayOfWeek = toOptionalNumber(value.day_of_week)
  const startTime = toOptionalString(value.start_time)
  const endTime = toOptionalString(value.end_time)
  const slotDuration = toOptionalNumber(value.slot_duration)

  if (
    id === null ||
    dayOfWeek === null ||
    startTime === null ||
    endTime === null ||
    slotDuration === null
  ) {
    return null
  }

  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
    return null
  }

  return {
    id,
    dayOfWeek,
    startTime,
    endTime,
    slotDuration,
    isActive: value.is_active !== false,
  }
}

export async function fetchDoctorSchedules(): Promise<DoctorScheduleList> {
  const items: DoctorSchedule[] = []
  let count = 0
  let page = 1
  let reachedLastPage = false

  while (page <= SCHEDULE_PAGE_LIMIT) {
    const { data } = await apiClient.get<unknown>(
      DOCTOR_SCHEDULES_PATH,
      page > 1 ? { params: { page } } : undefined,
    )

    const parsed = parseList(
      data,
      parseDoctorScheduleEntry,
      'Unexpected response from the scheduling API.',
    )
    items.push(...parsed.items)
    count = parsed.count

    if (!parsed.next) {
      reachedLastPage = true
      break
    }

    page += 1
  }

  items.sort(
    (first, second) =>
      first.dayOfWeek - second.dayOfWeek ||
      first.startTime.localeCompare(second.startTime),
  )

  return {
    items,
    count,
    isComplete: reachedLastPage && items.length === count,
  }
}

export async function createDoctorSchedule(
  payload: CreateDoctorSchedulePayload,
): Promise<DoctorSchedule> {
  const { data } = await apiClient.post<unknown>(
    DOCTOR_SCHEDULES_PATH,
    payload,
  )
  const entry = parseDoctorScheduleEntry(data)

  if (!entry) {
    throw new Error('Unexpected response from the scheduling API.')
  }

  return entry
}

/**
 * Activates or deactivates a weekly shift.
 *
 * Activating can fail with HTTP 400 when another active schedule already
 * exists for the same day of week; the caller surfaces that error message.
 */
export async function toggleScheduleStatus(
  id: number,
  isActive: boolean,
): Promise<DoctorSchedule> {
  const payload: ToggleDoctorSchedulePayload = { is_active: isActive }
  const { data } = await apiClient.patch<unknown>(
    `${DOCTOR_SCHEDULES_PATH}${id}/`,
    payload,
  )
  const entry = parseDoctorScheduleEntry(data)

  if (!entry) {
    throw new Error('Unexpected response from the scheduling API.')
  }

  return entry
}

export async function deleteSchedule(id: number): Promise<void> {
  await apiClient.delete(`${DOCTOR_SCHEDULES_PATH}${id}/`)
}

export async function fetchDoctorAvailableSlots(
  doctorId: number,
): Promise<TimeSlot[]> {
  return fetchDoctorSlots(doctorId)
}
