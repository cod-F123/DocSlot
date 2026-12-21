import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchDoctors, fetchSpecialties } from '../api/doctorsApi'
import type { DoctorListParams } from '../types'

export const doctorQueryKeys = {
  all: ['doctors'] as const,
  list: (params: DoctorListParams) => ['doctors', 'list', params] as const,
  specialties: ['doctors', 'specialties'] as const,
  detail: (doctorId: number | null) =>
    ['doctors', 'detail', doctorId] as const,
  slots: (doctorId: number | null) =>
    ['doctors', 'detail', doctorId, 'slots'] as const,
}

export function useDoctorsQuery(params: DoctorListParams) {
  return useQuery({
    queryKey: doctorQueryKeys.list(params),
    queryFn: () => fetchDoctors(params),
    // Keep the previous page visible while the next one loads.
    placeholderData: keepPreviousData,
  })
}

export function useSpecialtiesQuery() {
  return useQuery({
    queryKey: doctorQueryKeys.specialties,
    queryFn: fetchSpecialties,
    // Specialties change rarely; cache them for longer.
    staleTime: 1000 * 60 * 10,
  })
}
