import { z } from 'zod'
import { doctorMessages } from '../doctorMessages'

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const DAY_PATTERN = /^[0-6]$/

export const SLOT_DURATION_OPTIONS = [15, 30, 45, 60] as const

function toMinutes(value: string): number {
  const [hours = '0', minutes = '0'] = value.split(':')
  return Number(hours) * 60 + Number(minutes)
}

/**
 * Mirrors `DoctorScheduleSerializer`:
 * `day_of_week` (0 = Monday … 6 = Sunday), `start_time`, `end_time` and
 * `slot_duration` (5–180 minutes).
 */
export const createScheduleSchema = z
  .object({
    day_of_week: z
      .string()
      .trim()
      .min(1, doctorMessages.schedule.createValidation.dayRequired)
      .refine((value) => DAY_PATTERN.test(value), {
        message: doctorMessages.schedule.createValidation.dayInvalid,
      }),
    start_time: z
      .string()
      .trim()
      .min(1, doctorMessages.schedule.createValidation.startRequired)
      .regex(TIME_PATTERN, {
        message: doctorMessages.schedule.createValidation.startInvalid,
      }),
    end_time: z
      .string()
      .trim()
      .min(1, doctorMessages.schedule.createValidation.endRequired)
      .regex(TIME_PATTERN, {
        message: doctorMessages.schedule.createValidation.endInvalid,
      }),
    slot_duration: z
      .string()
      .trim()
      .min(1, doctorMessages.schedule.createValidation.durationRequired)
      .refine(
        (value) =>
          SLOT_DURATION_OPTIONS.includes(
            Number(value) as (typeof SLOT_DURATION_OPTIONS)[number],
          ),
        { message: doctorMessages.schedule.createValidation.durationInvalid },
      ),
  })
  .superRefine((values, ctx) => {
    if (
      !TIME_PATTERN.test(values.start_time) ||
      !TIME_PATTERN.test(values.end_time)
    ) {
      return
    }

    const start = toMinutes(values.start_time)
    const end = toMinutes(values.end_time)

    if (end <= start) {
      ctx.addIssue({
        code: 'custom',
        path: ['end_time'],
        message: doctorMessages.schedule.createValidation.endAfterStart,
      })
      return
    }

    const duration = Number(values.slot_duration)
    if (
      SLOT_DURATION_OPTIONS.includes(
        duration as (typeof SLOT_DURATION_OPTIONS)[number],
      ) &&
      (end - start) % duration !== 0
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['slot_duration'],
        message: doctorMessages.schedule.createValidation.windowNotDivisible,
      })
    }
  })

export type CreateScheduleFormValues = z.infer<typeof createScheduleSchema>
