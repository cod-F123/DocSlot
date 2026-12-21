import { useQuery } from '@tanstack/react-query'
import { fetchDoctorSlots } from '../api/doctorDetailApi'
import { doctorQueryKeys } from './useDoctors'

export function useDoctorSlots(doctorId: number | null) {
  return useQuery({
    queryKey: doctorQueryKeys.slots(doctorId),
    queryFn: () => {
      if (doctorId === null) {
        throw new Error('A doctor id is required.')
      }

      return fetchDoctorSlots(doctorId)
    },
    enabled: doctorId !== null,
    // Slots change more often than profile details, but avoid polling loops.
    staleTime: 1000 * 30,
  })
}
