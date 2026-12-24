import type { AppointmentStatus } from '../../appointments/types'
import { isSlotInPast } from '../../doctors/utils/doctorProfileFormat'
import type { DoctorAppointment } from '../types'

const CANCELLED_STATUSES = new Set<AppointmentStatus>([
  'CANCELLED',
  'CANCELLED_PATIENT',
  'CANCELLED_DOCTOR',
])

const TERMINAL_STATUSES = new Set<AppointmentStatus>(['COMPLETED', 'NO_SHOW'])

export function isCancelledAppointmentStatus(
  status: AppointmentStatus | null,
): boolean {
  return status !== null && CANCELLED_STATUSES.has(status)
}

export function isUpcomingDoctorAppointment(
  appointment: DoctorAppointment,
  now: Date = new Date(),
): boolean {
  if (appointment.status === null) {
    return !isSlotInPast(appointment.timeSlot, now)
  }

  if (isCancelledAppointmentStatus(appointment.status)) {
    return false
  }

  if (TERMINAL_STATUSES.has(appointment.status)) {
    return false
  }

  return !isSlotInPast(appointment.timeSlot, now)
}

function compareSlotsAscending(
  first: DoctorAppointment,
  second: DoctorAppointment,
): number {
  return (
    first.timeSlot.date.localeCompare(second.timeSlot.date) ||
    first.timeSlot.startTime.localeCompare(second.timeSlot.startTime)
  )
}

export interface GroupedDoctorAppointments {
  upcoming: DoctorAppointment[]
  past: DoctorAppointment[]
  cancelled: DoctorAppointment[]
}

export function groupDoctorAppointments(
  items: DoctorAppointment[],
  now: Date = new Date(),
): GroupedDoctorAppointments {
  const upcoming: DoctorAppointment[] = []
  const past: DoctorAppointment[] = []
  const cancelled: DoctorAppointment[] = []

  for (const item of items) {
    if (isCancelledAppointmentStatus(item.status)) {
      cancelled.push(item)
    } else if (isUpcomingDoctorAppointment(item, now)) {
      upcoming.push(item)
    } else {
      past.push(item)
    }
  }

  upcoming.sort(compareSlotsAscending)
  past.sort((first, second) => compareSlotsAscending(second, first))
  cancelled.sort((first, second) => compareSlotsAscending(second, first))

  return { upcoming, past, cancelled }
}
