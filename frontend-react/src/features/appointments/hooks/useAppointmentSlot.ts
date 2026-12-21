import { useQuery } from '@tanstack/react-query'
import { fetchTimeSlotById } from '../api/appointmentsApi'

export const appointmentQueryKeys = {
  all: ['appointments'] as const,
  slot: (slotId: number | null) =>
    ['appointments', 'slot', slotId] as const,
  detail: (trackingCode: string | null) =>
    ['appointments', 'detail', trackingCode] as const,
  list: ['appointments', 'list'] as const,
}

export function useAppointmentSlot(slotId: number | null) {
  return useQuery({
    queryKey: appointmentQueryKeys.slot(slotId),
    queryFn: () => {
      if (slotId === null) {
        throw new Error('A slot id is required.')
      }

      return fetchTimeSlotById(slotId)
    },
    enabled: slotId !== null,
    // Availability can change at any time; always re-check when the page opens.
    staleTime: 0,
    refetchOnMount: 'always',
  })
}
