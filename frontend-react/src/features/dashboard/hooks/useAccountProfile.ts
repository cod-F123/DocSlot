import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  authApi,
  type UpdateAccountProfilePayload,
} from '../../auth/api/authApi'
import { useAuth } from '../../auth/context/authContext'

export const accountQueryKeys = {
  profile: ['account', 'profile'] as const,
}

export function useAccountProfile() {
  return useQuery({
    queryKey: accountQueryKeys.profile,
    queryFn: () => authApi.getAccountProfile(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useUpdateAccountProfile() {
  const queryClient = useQueryClient()
  const { refreshUser } = useAuth()

  return useMutation({
    mutationFn: (payload: UpdateAccountProfilePayload) =>
      authApi.updateCurrentUser(payload),
    onSuccess: (profile) => {
      queryClient.setQueryData(accountQueryKeys.profile, profile)
      // The save already succeeded; keep the auth header in sync without
      // surfacing a secondary refresh failure as a failed save.
      void refreshUser().catch(() => undefined)
    },
  })
}
