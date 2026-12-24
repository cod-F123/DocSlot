import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteSchedule,
  fetchDoctorAvailableSlots,
  fetchDoctorSchedules,
  toggleScheduleStatus,
} from '../api/doctorApi'
import { doctorQueryKeys } from './useDoctorProfile'

export function useDoctorSchedules() {
  return useQuery({
    queryKey: doctorQueryKeys.schedules,
    queryFn: fetchDoctorSchedules,
    staleTime: 1000 * 60 * 2,
  })
}

export function useDoctorAvailableSlots(doctorId: number | null) {
  return useQuery({
    queryKey: doctorQueryKeys.slots(doctorId),
    queryFn: () => {
      if (doctorId === null) {
        throw new Error('A doctor profile id is required.')
      }

      return fetchDoctorAvailableSlots(doctorId)
    },
    enabled: doctorId !== null,
    staleTime: 1000 * 30,
  })
}

export interface ToggleScheduleStatusVariables {
  id: number
  isActive: boolean
}

function invalidateScheduleData(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  void queryClient.invalidateQueries({ queryKey: doctorQueryKeys.schedules })
  // Toggling or deleting a shift changes which slots are published, so refresh
  // every cached slot list as well.
  void queryClient.invalidateQueries({ queryKey: doctorQueryKeys.slotsAll })
}

export function useToggleScheduleStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, isActive }: ToggleScheduleStatusVariables) =>
      toggleScheduleStatus(id, isActive),
    onSuccess: () => invalidateScheduleData(queryClient),
  })
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => deleteSchedule(id),
    onSuccess: () => invalidateScheduleData(queryClient),
  })
}
