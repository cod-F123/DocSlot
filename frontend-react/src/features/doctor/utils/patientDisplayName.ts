import type { AppointmentPatient } from '../../appointments/types'
import { doctorMessages } from '../doctorMessages'

export function getPatientDisplayName(
  patient: AppointmentPatient | null,
): string {
  if (!patient) {
    return doctorMessages.appointment.unknownPatient
  }

  const fullName = `${patient.firstName} ${patient.lastName}`.trim()
  return fullName || doctorMessages.appointment.patientFallback(patient.id)
}
