import type { Doctor, TimeSlot } from '../../doctors/types'

/** Status values defined by `apps.appointments.models.Appointment.Status`. */
export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'CANCELLED_PATIENT'
  | 'CANCELLED_DOCTOR'
  | 'NO_SHOW'

/**
 * Booking payload accepted by `AppointmentBookingSerializer`.
 * The backend field name is `time_slot` (a TimeSlot primary key).
 */
export interface AppointmentBookingPayload {
  time_slot: number
  patient_notes?: string
}

/** Normalized create response from `AppointmentBookingSerializer`. */
export interface AppointmentBookingResponse {
  id: number
  trackingCode: string
  timeSlotId: number
  patientNotes: string
  createdAt: string | null
}

export interface AppointmentPatient {
  id: number
  firstName: string
  lastName: string
}

/** Normalized retrieve response from `AppointmentSerializer`. */
export interface AppointmentDetail {
  id: number
  trackingCode: string
  patient: AppointmentPatient | null
  timeSlot: TimeSlot | null
  /** Raw backend status; mapped to a label in the UI. */
  status: string
  patientNotes: string
  cancellationReason: string
  createdAt: string | null
  updatedAt: string | null
}

export interface CreateAppointmentVariables {
  timeSlotId: number
  doctorId: number | null
}

/**
 * Normalized row from `GET /appointments/api/v1/approintments/`.
 *
 * The list serializer omits `patient`, `patient_notes` and
 * `cancellation_reason`. Doctor name/specialty/fee are not nested either, so
 * they are joined from the public doctor endpoint (`doctor` may be `null` when
 * the doctor profile is unavailable or no longer public).
 */
export interface PatientAppointment {
  id: number
  trackingCode: string
  status: AppointmentStatus | null
  timeSlot: TimeSlot
  createdAt: string | null
  updatedAt: string | null
  doctor: Doctor | null
}

/**
 * Result of walking the paginated appointments endpoint.
 * `count` is the backend-provided total. `isComplete` is true only when every
 * page was fetched and every row parsed, so derived counts are trustworthy.
 */
export interface PatientAppointmentList {
  items: PatientAppointment[]
  count: number
  isComplete: boolean
}
