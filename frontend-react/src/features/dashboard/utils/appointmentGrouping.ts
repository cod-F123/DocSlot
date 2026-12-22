import type { PatientAppointment } from '../../appointments/types'
import { isSlotInPast } from '../../doctors/utils/doctorProfileFormat'

const TERMINAL_STATUSES = new Set([
  'COMPLETED',
  'CANCELLED',
  'CANCELLED_PATIENT',
  'CANCELLED_DOCTOR',
  'NO_SHOW',
])

export function isTerminalAppointment(
  appointment: PatientAppointment,
): boolean {
  return (
    appointment.status !== null && TERMINAL_STATUSES.has(appointment.status)
  )
}

/**
 * Upcoming means the appointment is still active (not completed/cancelled) and
 * its slot start has not passed. Slot date/time are wall-clock values as
 * returned by the API, matching the existing booking UI.
 */
export function isUpcomingAppointment(
  appointment: PatientAppointment,
  now: Date = new Date(),
): boolean {
  if (isTerminalAppointment(appointment)) {
    return false
  }

  return !isSlotInPast(appointment.timeSlot, now)
}

function compareSlotsAscending(
  first: PatientAppointment,
  second: PatientAppointment,
): number {
  return (
    first.timeSlot.date.localeCompare(second.timeSlot.date) ||
    first.timeSlot.startTime.localeCompare(second.timeSlot.startTime)
  )
}

export interface GroupedPatientAppointments {
  upcoming: PatientAppointment[]
  past: PatientAppointment[]
}

export function groupPatientAppointments(
  items: PatientAppointment[],
  now: Date = new Date(),
): GroupedPatientAppointments {
  const upcoming: PatientAppointment[] = []
  const past: PatientAppointment[] = []

  for (const item of items) {
    if (isUpcomingAppointment(item, now)) {
      upcoming.push(item)
    } else {
      past.push(item)
    }
  }

  upcoming.sort(compareSlotsAscending)
  past.sort((first, second) => compareSlotsAscending(second, first))

  return { upcoming, past }
}
