import { z } from 'zod'
import { dashboardMessages } from '../dashboardMessages'

/**
 * Mirrors the writable fields of `UserSerializer`:
 * `first_name` and `last_name` (max_length=50, blank allowed).
 */
export const profileSchema = z.object({
  first_name: z
    .string()
    .trim()
    .max(50, dashboardMessages.profile.validation.firstNameMax),
  last_name: z
    .string()
    .trim()
    .max(50, dashboardMessages.profile.validation.lastNameMax),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
