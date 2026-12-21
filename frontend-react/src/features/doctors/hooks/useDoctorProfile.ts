import { useQuery } from '@tanstack/react-query'
import {
  fetchDoctorDetail,
  isDoctorNotFoundError,
} from '../api/doctorDetailApi'
import { doctorQueryKeys } from './useDoctors'

export function useDoctorProfile(doctorId: number | null) {
  return useQuery({
    queryKey: doctorQueryKeys.detail(doctorId),
    queryFn: () => {
      if (doctorId === null) {
        throw new Error('A doctor id is required.')
      }

      return fetchDoctorDetail(doctorId)
    },
    enabled: doctorId !== null,
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) =>
      !isDoctorNotFoundError(error) && failureCount < 1,
  })
}
