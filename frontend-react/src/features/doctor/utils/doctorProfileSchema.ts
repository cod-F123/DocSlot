import { z } from 'zod'
import { doctorMessages } from '../doctorMessages'

const CONSULTATION_FEE_PATTERN = /^\d+(\.\d{1,2})?$/
const MAX_CONSULTATION_FEE = 9999999999.99
const MAX_LICENSE_LENGTH = 50
const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024
const AVATAR_MIME_TYPES = ['image/jpeg', 'image/png']

/** Validates a newly selected avatar file (JPEG/PNG, max 5 MB). */
export const avatarFileSchema = z
  .instanceof(File)
  .refine((file) => AVATAR_MIME_TYPES.includes(file.type), {
    message: doctorMessages.profile.validation.avatarType,
  })
  .refine((file) => file.size <= MAX_AVATAR_SIZE_BYTES, {
    message: doctorMessages.profile.validation.avatarSize,
  })

/**
 * Mirrors the writable fields of `DoctorProfileApplySerializer`:
 * `specialty_id`, `medical_license_number`, `consultation_fee`
 * (DecimalField max_digits=12, decimal_places=2) and `bio`.
 *
 * `medical_license_number` is required while creating a profile and while the
 * profile is unverified. Once verified the backend locks it, so the field is
 * optional and stripped from the update payload.
 */
export interface DoctorProfileSchemaOptions {
  mode: 'create' | 'edit'
  isVerified?: boolean
}

export function createDoctorProfileSchema({
  mode,
  isVerified = false,
}: DoctorProfileSchemaOptions) {
  const isLicenseEditable = mode === 'create' || !isVerified

  return z.object({
    avatar: z.union([avatarFileSchema, z.url(), z.null()]).optional(),
    medical_license_number: isLicenseEditable
      ? z
          .string()
          .trim()
          .min(1, doctorMessages.profile.validation.licenseRequired)
          .max(MAX_LICENSE_LENGTH, doctorMessages.profile.validation.licenseTooLong)
      : z.string().trim().optional(),
    specialty_id:
      mode === 'create'
        ? z
            .string()
            .trim()
            .min(1, doctorMessages.profile.validation.specialtyRequired)
            .refine((value) => /^\d+$/.test(value), {
              message: doctorMessages.profile.validation.specialtyInvalid,
            })
        : z
            .string()
            .trim()
            .refine((value) => value === '' || /^\d+$/.test(value), {
              message: doctorMessages.profile.validation.specialtyInvalid,
            }),
    consultation_fee: z
      .string()
      .trim()
      .min(1, doctorMessages.profile.validation.feeRequired)
      .refine((value) => CONSULTATION_FEE_PATTERN.test(value), {
        message: doctorMessages.profile.validation.feeInvalid,
      })
      .refine((value) => Number(value) <= MAX_CONSULTATION_FEE, {
        message: doctorMessages.profile.validation.feeTooLarge,
      }),
    bio: z.string().trim(),
  })
}

export type DoctorProfileFormValues = z.infer<
  ReturnType<typeof createDoctorProfileSchema>
>
