import { useMutation, useQueryClient } from '@tanstack/react-query'
import { doctorQueryKeys } from '../../doctors/hooks/useDoctors'
import { createAppointment } from '../api/appointmentsApi'
import type { CreateAppointmentVariables } from '../types'
import { appointmentQueryKeys } from './useAppointmentSlot'

export function useCreateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (variables: CreateAppointmentVariables) =>
      createAppointment({ time_slot: variables.timeSlotId }),
    // Never retry a booking POST automatically: an ambiguous failure could
    // otherwise create a duplicate appointment.
    retry: false,
    onSuccess: (appointment, variables) => {
      void queryClient.invalidateQueries({
        queryKey: appointmentQueryKeys.slot(variables.timeSlotId),
      })
      void queryClient.invalidateQueries({
        queryKey: appointmentQueryKeys.list,
      })

      if (variables.doctorId !== null) {
        void queryClient.invalidateQueries({
          queryKey: doctorQueryKeys.slots(variables.doctorId),
        })
      }

      void queryClient.invalidateQueries({
        queryKey: appointmentQueryKeys.detail(appointment.trackingCode),
      })
    },
  })
}
