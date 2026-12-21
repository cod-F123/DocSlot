import { useQuery } from '@tanstack/react-query'
import {
  fetchAppointmentDetail,
  isApiNotFoundError,
} from '../api/appointmentsApi'
import { appointmentQueryKeys } from './useAppointmentSlot'

export function useAppointmentDetail(trackingCode: string | null) {
  return useQuery({
    queryKey: appointmentQueryKeys.detail(trackingCode),
    queryFn: () => {
      if (!trackingCode) {
        throw new Error('A tracking code is required.')
      }

      return fetchAppointmentDetail(trackingCode)
    },
    enabled: trackingCode !== null,
    staleTime: 1000 * 30,
    retry: (failureCount, error) =>
      !isApiNotFoundError(error) && failureCount < 1,
  })
}
