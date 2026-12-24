import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Loader2 } from 'lucide-react'
import { getApiErrorMessage, getApiFieldErrors } from '../../../api/errors'
import { Modal } from '../../../components/ui/Modal'
import { cn } from '../../../lib/utils'
import {
  errorTextClassName,
  inputBaseClassName,
  inputDefaultClassName,
  inputErrorClassName,
  labelClassName,
} from '../../auth/components/formStyles'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
  selectClassName,
} from '../../doctors/components/doctorStyles'
import { doctorMessages } from '../doctorMessages'
import { useCreateSchedule } from '../hooks/useCreateSchedule'
import type { CreateDoctorSchedulePayload } from '../types'
import {
  createScheduleSchema,
  SLOT_DURATION_OPTIONS,
  type CreateScheduleFormValues,
} from '../utils/scheduleSchema'

interface CreateScheduleFormProps {
  onClose: () => void
  onSuccess: (message: string) => void
  onSubmittingChange: (isSubmitting: boolean) => void
}

function CreateScheduleForm({
  onClose,
  onSuccess,
  onSubmittingChange,
}: CreateScheduleFormProps) {
  const createSchedule = useCreateSchedule()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: {
      day_of_week: '',
      start_time: '09:00',
      end_time: '17:00',
      slot_duration: '30',
    },
  })

  const onSubmit = async (values: CreateScheduleFormValues) => {
    setFormError(null)

    const payload: CreateDoctorSchedulePayload = {
      day_of_week: Number(values.day_of_week),
      start_time: values.start_time,
      end_time: values.end_time,
      slot_duration: Number(values.slot_duration),
      is_active: true,
    }

    onSubmittingChange(true)

    try {
      await createSchedule.mutateAsync(payload)
      onSuccess(doctorMessages.schedule.createSuccess)
      onClose()
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error)
      const unmappedMessages: string[] = []
      let hasFieldError = false

      for (const [field, message] of Object.entries(fieldErrors)) {
        if (
          field === 'day_of_week' ||
          field === 'start_time' ||
          field === 'end_time' ||
          field === 'slot_duration'
        ) {
          setError(field, { type: 'server', message })
          hasFieldError = true
        } else {
          unmappedMessages.push(message)
        }
      }

      if (unmappedMessages.length > 0) {
        setFormError(unmappedMessages.join(' '))
      } else if (!hasFieldError) {
        setFormError(
          getApiErrorMessage(
            error,
            doctorMessages.schedule.createErrorFallback,
          ),
        )
      }
    } finally {
      onSubmittingChange(false)
    }
  }

  const isSaving = isSubmitting || createSchedule.isPending

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>{formError}</p>
        </div>
      )}

      <div>
        <label htmlFor="schedule-day" className={labelClassName}>
          {doctorMessages.schedule.dayLabel}
        </label>
        <select
          id="schedule-day"
          aria-invalid={errors.day_of_week ? 'true' : 'false'}
          aria-describedby={
            errors.day_of_week ? 'schedule-day-error' : undefined
          }
          {...register('day_of_week')}
          className={cn(
            selectClassName,
            'mt-1.5',
            errors.day_of_week && inputErrorClassName,
          )}
        >
          <option value="">{doctorMessages.schedule.dayPlaceholder}</option>
          {doctorMessages.schedule.dayLabels.map((label, index) => (
            <option key={label} value={index}>
              {label}
            </option>
          ))}
        </select>
        {errors.day_of_week && (
          <p id="schedule-day-error" className={errorTextClassName}>
            {errors.day_of_week.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="schedule-start-time" className={labelClassName}>
            {doctorMessages.schedule.startTimeLabel}
          </label>
          <input
            id="schedule-start-time"
            type="time"
            step={900}
            aria-invalid={errors.start_time ? 'true' : 'false'}
            aria-describedby={
              errors.start_time ? 'schedule-start-time-error' : undefined
            }
            {...register('start_time')}
            className={cn(
              inputBaseClassName,
              errors.start_time
                ? inputErrorClassName
                : inputDefaultClassName,
              'mt-1.5',
            )}
          />
          {errors.start_time && (
            <p id="schedule-start-time-error" className={errorTextClassName}>
              {errors.start_time.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="schedule-end-time" className={labelClassName}>
            {doctorMessages.schedule.endTimeLabel}
          </label>
          <input
            id="schedule-end-time"
            type="time"
            step={900}
            aria-invalid={errors.end_time ? 'true' : 'false'}
            aria-describedby={
              errors.end_time ? 'schedule-end-time-error' : undefined
            }
            {...register('end_time')}
            className={cn(
              inputBaseClassName,
              errors.end_time ? inputErrorClassName : inputDefaultClassName,
              'mt-1.5',
            )}
          />
          {errors.end_time && (
            <p id="schedule-end-time-error" className={errorTextClassName}>
              {errors.end_time.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="schedule-slot-duration" className={labelClassName}>
          {doctorMessages.schedule.slotDurationLabel}
        </label>
        <select
          id="schedule-slot-duration"
          aria-invalid={errors.slot_duration ? 'true' : 'false'}
          aria-describedby={
            errors.slot_duration ? 'schedule-slot-duration-error' : undefined
          }
          {...register('slot_duration')}
          className={cn(
            selectClassName,
            'mt-1.5',
            errors.slot_duration && inputErrorClassName,
          )}
        >
          {SLOT_DURATION_OPTIONS.map((minutes) => (
            <option key={minutes} value={minutes}>
              {doctorMessages.schedule.slotDurationOption(minutes)}
            </option>
          ))}
        </select>
        {errors.slot_duration && (
          <p id="schedule-slot-duration-error" className={errorTextClassName}>
            {errors.slot_duration.message}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          className={secondaryButtonClassName}
        >
          {doctorMessages.schedule.cancel}
        </button>
        <button
          type="submit"
          disabled={isSaving}
          aria-busy={isSaving}
          className={cn(primaryButtonClassName, 'w-auto')}
        >
          {isSaving && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {isSaving
            ? doctorMessages.schedule.creating
            : doctorMessages.schedule.createSubmit}
        </button>
      </div>
    </form>
  )
}

interface CreateScheduleModalProps {
  open: boolean
  onClose: () => void
  onSuccess: (message: string) => void
}

export function CreateScheduleModal({
  open,
  onClose,
  onSuccess,
}: CreateScheduleModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  return (
    <Modal
      open={open}
      onClose={onClose}
      titleId="create-schedule-title"
      title={doctorMessages.schedule.createModalTitle}
      description={doctorMessages.schedule.createModalDescription}
      closeLabel={doctorMessages.schedule.closeModal}
      closeDisabled={isSubmitting}
    >
      <CreateScheduleForm
        onClose={onClose}
        onSuccess={onSuccess}
        onSubmittingChange={setIsSubmitting}
      />
    </Modal>
  )
}
