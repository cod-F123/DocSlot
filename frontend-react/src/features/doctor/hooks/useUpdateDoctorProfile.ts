import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateDoctorProfile } from '../api/doctorApi'
import type { UpdateDoctorProfilePayload } from '../types'
import { doctorQueryKeys } from './useDoctorProfile'

export function useUpdateDoctorProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UpdateDoctorProfilePayload) =>
      updateDoctorProfile(payload),
    onSuccess: (profile) => {
      queryClient.setQueryData(doctorQueryKeys.profile, profile)
      void queryClient.invalidateQueries({ queryKey: doctorQueryKeys.profile })
      // Public directory and detail pages show specialty, fee and bio.
      void queryClient.invalidateQueries({ queryKey: ['doctors', 'list'] })
      void queryClient.invalidateQueries({ queryKey: ['doctors', 'detail'] })
    },
  })
}
