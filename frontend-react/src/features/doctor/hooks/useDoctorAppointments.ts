import { useQuery } from '@tanstack/react-query'
import { fetchDoctorAppointments } from '../api/doctorApi'
import { doctorQueryKeys } from './useDoctorProfile'

export function useDoctorAppointments() {
  return useQuery({
    queryKey: doctorQueryKeys.appointments,
    queryFn: fetchDoctorAppointments,
    staleTime: 1000 * 60,
  })
}
