import { z } from 'zod'
import { authMessages } from '../authMessages'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, authMessages.validation.emailRequired)
    .email(authMessages.validation.emailInvalid),
  password: z
    .string()
    .min(1, authMessages.validation.passwordRequired)
    .min(8, authMessages.validation.passwordMin),
  rememberMe: z.boolean().optional(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, authMessages.validation.firstNameRequired)
      .max(50, authMessages.validation.firstNameMax),
    lastName: z
      .string()
      .trim()
      .min(1, authMessages.validation.lastNameRequired)
      .max(50, authMessages.validation.lastNameMax),
    email: z
      .string()
      .trim()
      .min(1, authMessages.validation.emailRequired)
      .email(authMessages.validation.emailInvalid),
    password: z
      .string()
      .min(1, authMessages.validation.passwordRequired)
      .min(8, authMessages.validation.passwordMin)
      .regex(/[A-Za-z]/, authMessages.validation.passwordLetter)
      .regex(/\d/, authMessages.validation.passwordNumber),
    confirmPassword: z
      .string()
      .min(1, authMessages.validation.confirmPasswordRequired),
    role: z.enum(['PATIENT', 'DOCTOR']),
    acceptTerms: z
      .boolean()
      .refine((value) => value, authMessages.validation.termsRequired),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: authMessages.validation.passwordsMismatch,
    path: ['confirmPassword'],
  })

export type RegisterFormValues = z.infer<typeof registerSchema>
