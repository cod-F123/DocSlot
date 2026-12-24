import { useQuery } from '@tanstack/react-query'
import {
  fetchDoctorProfile,
  isDoctorProfileNotFoundError,
} from '../api/doctorApi'

export const doctorQueryKeys = {
  all: ['doctor'] as const,
  profile: ['doctor', 'profile'] as const,
  appointments: ['doctor', 'appointments'] as const,
  schedules: ['doctor', 'schedules'] as const,
  slotsAll: ['doctor', 'slots'] as const,
  slots: (doctorId: number | null) => ['doctor', 'slots', doctorId] as const,
}

export function useDoctorProfile() {
  const query = useQuery({
    queryKey: doctorQueryKeys.profile,
    queryFn: fetchDoctorProfile,
    staleTime: 1000 * 60 * 5,
    retry: (failureCount, error) =>
      !isDoctorProfileNotFoundError(error) && failureCount < 1,
  })

  return {
    ...query,
    /** True when the doctor has a persisted profile. */
    hasProfile: query.data != null,
    /** True when the backend returned 404 (expected for new doctors). */
    isNotFound: query.isSuccess && query.data === null,
  }
}
