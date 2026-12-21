import type { TimeSlot } from '../../doctors/types'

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
