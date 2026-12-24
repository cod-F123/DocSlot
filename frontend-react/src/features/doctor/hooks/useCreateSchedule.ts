import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createDoctorSchedule } from '../api/doctorApi'
import type { CreateDoctorSchedulePayload } from '../types'
import { doctorQueryKeys } from './useDoctorProfile'

export function useCreateSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateDoctorSchedulePayload) =>
      createDoctorSchedule(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: doctorQueryKeys.schedules,
      })
      // The backend queues slot generation for the new schedule; refresh any
      // cached slot lists so newly generated slots appear.
      void queryClient.invalidateQueries({
        queryKey: doctorQueryKeys.slotsAll,
      })
    },
  })
}
