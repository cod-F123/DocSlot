import type {
  AppointmentPatient,
  AppointmentStatus,
} from '../../appointments/types'
import type { Specialty, TimeSlot } from '../../doctors/types'

/** Normalized doctor profile returned by `GET /doctors/api/v1/doctors/me/`. */
export interface DoctorProfile {
  id: number
  specialty: Specialty | null
  medicalLicenseNumber: string
  consultationFee: number | null
  bio: string
  avatarUrl: string | null
  isVerified: boolean
  createdAt: string | null
}

/**
 * Appointment booked for the signed-in doctor.
 *
 * The list endpoint omits patient details, so `patient`, `patientNotes` and
 * `cancellationReason` are joined from the appointment detail endpoint.
 */
export interface DoctorAppointment {
  id: number
  trackingCode: string
  patient: AppointmentPatient | null
  timeSlot: TimeSlot
  status: AppointmentStatus | null
  patientNotes: string
  cancellationReason: string
  createdAt: string | null
  updatedAt: string | null
}

export interface DoctorAppointmentList {
  items: DoctorAppointment[]
  count: number
  /** True only when every page was fetched and every row parsed. */
  isComplete: boolean
}

/** Weekly working shift returned by `GET /scheduling/api/v1/doctor-schedules/`. */
export interface DoctorSchedule {
  id: number
  dayOfWeek: number
  startTime: string
  endTime: string
  slotDuration: number
  isActive: boolean
}

export interface DoctorScheduleList {
  items: DoctorSchedule[]
  count: number
  isComplete: boolean
}

/**
 * Writable fields of `DoctorScheduleSerializer`.
 * `day_of_week` follows Django's `Weekday` choices (0 = Monday … 6 = Sunday).
 * Creating a schedule triggers backend slot generation via a post_save signal.
 */
export interface CreateDoctorSchedulePayload {
  day_of_week: number
  start_time: string
  end_time: string
  slot_duration: number
  is_active?: boolean
}

/** Body accepted by `PATCH /scheduling/api/v1/doctor-schedules/{id}/`. */
export interface ToggleDoctorSchedulePayload {
  is_active: boolean
}

/**
 * Writable fields of `DoctorProfileApplySerializer`.
 * `medical_license_number` is only accepted while the profile is unverified;
 * once `is_verified` is true the backend rejects changes to it.
 */
export interface UpdateDoctorProfilePayload {
  specialty_id?: number
  medical_license_number?: string
  consultation_fee?: string
  bio?: string
  avatar?: File | null
}

/** Fields accepted by `POST /doctors/api/v1/doctors/me/`. */
export interface CreateDoctorProfilePayload {
  specialty_id: number
  medical_license_number: string
  consultation_fee: string
  bio: string
  avatar?: File | null
}
