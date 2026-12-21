import { appointmentsMessages } from '../appointmentsMessages'

const STATUS_LABELS: Record<string, string> = {
  PENDING: appointmentsMessages.success.statusLabels.PENDING,
  CONFIRMED: appointmentsMessages.success.statusLabels.CONFIRMED,
  COMPLETED: appointmentsMessages.success.statusLabels.COMPLETED,
  CANCELLED: appointmentsMessages.success.statusLabels.CANCELLED,
  CANCELLED_PATIENT:
    appointmentsMessages.success.statusLabels.CANCELLED_PATIENT,
  CANCELLED_DOCTOR:
    appointmentsMessages.success.statusLabels.CANCELLED_DOCTOR,
  NO_SHOW: appointmentsMessages.success.statusLabels.NO_SHOW,
}

export function getAppointmentStatusLabel(status: string): string {
  return (
    STATUS_LABELS[status] ??
    (status || appointmentsMessages.success.unknownStatus)
  )
}

export function isConfirmedAppointmentStatus(status: string): boolean {
  return status === 'CONFIRMED' || status === 'COMPLETED'
}
