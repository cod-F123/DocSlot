import { useQuery } from '@tanstack/react-query'
import { fetchPatientAppointments } from '../../appointments/api/appointmentsApi'
import { appointmentQueryKeys } from '../../appointments/hooks/useAppointmentSlot'

/**
 * Shares the `['appointments', 'list']` prefix so the existing booking
 * mutation invalidates this query after a new appointment is created.
 */
export const patientAppointmentsQueryKey = [
  ...appointmentQueryKeys.list,
  'patient',
] as const

export function usePatientAppointments() {
  return useQuery({
    queryKey: patientAppointmentsQueryKey,
    queryFn: fetchPatientAppointments,
    staleTime: 1000 * 60,
  })
}
