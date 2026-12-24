import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, Loader2, Lock, Upload, X } from 'lucide-react'
import { getApiErrorMessage, getApiFieldErrors } from '../../../api/errors'
import { Toast } from '../../../components/ui/Toast'
import { cn } from '../../../lib/utils'
import { useAuth } from '../../auth/context/authContext'
import {
  errorTextClassName,
  inputBaseClassName,
  inputDefaultClassName,
  inputErrorClassName,
  labelClassName,
} from '../../auth/components/formStyles'
import { DashboardErrorState } from '../../dashboard/components/DashboardErrorState'
import {
  primaryButtonClassName,
  selectClassName,
} from '../../doctors/components/doctorStyles'
import { DoctorAvatar } from '../../doctors/components/DoctorAvatar'
import { useSpecialtiesQuery } from '../../doctors/hooks/useDoctors'
import { doctorMessages } from '../doctorMessages'
import { useCreateDoctorProfile } from '../hooks/useCreateDoctorProfile'
import { useDoctorProfile } from '../hooks/useDoctorProfile'
import { useUpdateDoctorProfile } from '../hooks/useUpdateDoctorProfile'
import type { DoctorProfile, UpdateDoctorProfilePayload } from '../types'
import {
  avatarFileSchema,
  createDoctorProfileSchema,
  type DoctorProfileFormValues,
} from '../utils/doctorProfileSchema'

interface DoctorProfileFormProps {
  profile: DoctorProfile | null
  doctorName: string
  onSuccess: (message: string) => void
}

function DoctorProfileForm({
  profile,
  doctorName,
  onSuccess,
}: DoctorProfileFormProps) {
  const isCreate = profile === null
  const isVerified = profile?.isVerified === true
  const licenseLocked = !isCreate && isVerified

  const createProfile = useCreateDoctorProfile()
  const updateProfile = useUpdateDoctorProfile()
  const specialtiesQuery = useSpecialtiesQuery()
  const [formError, setFormError] = useState<string | null>(null)
  const avatarInputRef = useRef<HTMLInputElement>(null)

  const schema = useMemo(
    () =>
      createDoctorProfileSchema({
        mode: isCreate ? 'create' : 'edit',
        isVerified,
      }),
    [isCreate, isVerified],
  )

  const currentSpecialty = profile?.specialty ?? null
  const defaultValues: DoctorProfileFormValues = {
    avatar: null,
    medical_license_number: profile?.medicalLicenseNumber ?? '',
    specialty_id: currentSpecialty ? String(currentSpecialty.id) : '',
    consultation_fee:
      profile && profile.consultationFee !== null
        ? profile.consultationFee.toFixed(2)
        : '',
    bio: profile?.bio ?? '',
  }

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DoctorProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  })

  const avatarValue = useWatch({ control, name: 'avatar' })
  const selectedAvatarFile = avatarValue instanceof File ? avatarValue : null
  const avatarPreviewUrl = useMemo(
    () =>
      selectedAvatarFile ? URL.createObjectURL(selectedAvatarFile) : null,
    [selectedAvatarFile],
  )
  const avatarSrc = avatarPreviewUrl ?? profile?.avatarUrl ?? null

  useEffect(() => {
    if (!avatarPreviewUrl) {
      return
    }

    return () => URL.revokeObjectURL(avatarPreviewUrl)
  }, [avatarPreviewUrl])

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null

    if (!file) {
      setValue('avatar', null, { shouldValidate: true })
      return
    }

    const result = avatarFileSchema.safeParse(file)
    if (!result.success) {
      setError('avatar', {
        type: 'manual',
        message:
          result.error.issues[0]?.message ??
          doctorMessages.profile.validation.avatarType,
      })
      event.target.value = ''
      return
    }

    clearErrors('avatar')
    setValue('avatar', file, { shouldValidate: true })
  }

  const handleRemoveAvatar = () => {
    clearErrors('avatar')
    setValue('avatar', null, { shouldValidate: true })
    if (avatarInputRef.current) {
      avatarInputRef.current.value = ''
    }
  }

  const specialtyOptions = specialtiesQuery.data
    ? [...specialtiesQuery.data]
    : []
  if (
    currentSpecialty &&
    !specialtyOptions.some(
      (specialty) => specialty.id === currentSpecialty.id,
    )
  ) {
    specialtyOptions.unshift(currentSpecialty)
  }

  const onSubmit = async (values: DoctorProfileFormValues) => {
    setFormError(null)

    const licenseNumber = values.medical_license_number?.trim() ?? ''
    const selectedAvatar =
      values.avatar instanceof File ? values.avatar : null
    const basePayload = {
      consultation_fee: values.consultation_fee.trim(),
      bio: values.bio.trim(),
    }

    try {
      if (isCreate) {
        await createProfile.mutateAsync({
          ...basePayload,
          specialty_id: Number(values.specialty_id),
          medical_license_number: licenseNumber,
          avatar: selectedAvatar,
        })
        onSuccess(doctorMessages.profile.createSuccess)
        return
      }

      const payload: UpdateDoctorProfilePayload = { ...basePayload }

      if (values.specialty_id) {
        payload.specialty_id = Number(values.specialty_id)
      }

      // Once verified, the backend rejects license changes: omit the field.
      if (!licenseLocked) {
        payload.medical_license_number = licenseNumber
      }

      if (selectedAvatar) {
        payload.avatar = selectedAvatar
      }

      const updated = await updateProfile.mutateAsync(payload)
      reset({
        avatar: null,
        medical_license_number: updated.medicalLicenseNumber,
        specialty_id: updated.specialty ? String(updated.specialty.id) : '',
        consultation_fee:
          updated.consultationFee !== null
            ? updated.consultationFee.toFixed(2)
            : '',
        bio: updated.bio,
      })
      onSuccess(doctorMessages.profile.success)
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error)
      const unmappedMessages: string[] = []
      let hasFieldError = false

      for (const [field, message] of Object.entries(fieldErrors)) {
        if (field === 'medical_license_number') {
          setError('medical_license_number', { type: 'server', message })
          hasFieldError = true
        } else if (field === 'avatar') {
          setError('avatar', { type: 'server', message })
          hasFieldError = true
        } else if (field === 'specialty_id' || field === 'specialty') {
          setError('specialty_id', { type: 'server', message })
          hasFieldError = true
        } else if (field === 'consultation_fee') {
          setError('consultation_fee', { type: 'server', message })
          hasFieldError = true
        } else if (field === 'bio') {
          setError('bio', { type: 'server', message })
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
            isCreate
              ? doctorMessages.profile.createErrorFallback
              : doctorMessages.profile.saveErrorFallback,
          ),
        )
      }
    }
  }

  const isSaving =
    isSubmitting || (isCreate ? createProfile.isPending : updateProfile.isPending)

  const licenseHint = licenseLocked
    ? doctorMessages.profile.licenseLockedHelper
    : isCreate
      ? doctorMessages.profile.licenseCreateHelper
      : doctorMessages.profile.licenseUnverifiedHelper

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
        <p className={labelClassName}>
          {doctorMessages.profile.avatarLabel}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <DoctorAvatar
            key={avatarSrc ?? 'no-avatar'}
            name={doctorName}
            src={avatarSrc}
            className="h-20 w-20 text-xl"
          />
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="avatar"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-within:ring-2 focus-within:ring-blue-500/40 motion-reduce:transition-none"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {selectedAvatarFile
                  ? doctorMessages.profile.avatarChange
                  : doctorMessages.profile.avatarChoose}
                <input
                  ref={avatarInputRef}
                  id="avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  aria-invalid={errors.avatar ? 'true' : 'false'}
                  aria-describedby={
                    errors.avatar ? 'avatar-error' : 'avatar-hint'
                  }
                  className="sr-only"
                />
              </label>
              {selectedAvatarFile && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 motion-reduce:transition-none"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  {doctorMessages.profile.avatarRemove}
                </button>
              )}
            </div>
            <p id="avatar-hint" className="text-xs text-slate-500">
              {doctorMessages.profile.avatarHint}
            </p>
            {errors.avatar && (
              <p id="avatar-error" className={errorTextClassName}>
                {errors.avatar.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="medical_license_number" className={labelClassName}>
            {doctorMessages.profile.licenseLabel}
          </label>
          {licenseLocked && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              <Lock className="h-3 w-3" aria-hidden="true" />
              {doctorMessages.profile.verifiedLockedBadge}
            </span>
          )}
        </div>
        <div className="relative mt-1.5">
          <input
            id="medical_license_number"
            type="text"
            autoComplete="off"
            readOnly={licenseLocked}
            disabled={licenseLocked}
            aria-invalid={errors.medical_license_number ? 'true' : 'false'}
            aria-describedby={
              errors.medical_license_number
                ? 'medical_license_number-error'
                : 'medical_license_number-hint'
            }
            {...register('medical_license_number')}
            className={cn(
              inputBaseClassName,
              errors.medical_license_number
                ? inputErrorClassName
                : inputDefaultClassName,
              licenseLocked &&
                'cursor-not-allowed border-slate-200 bg-slate-50 pr-10 text-slate-500',
            )}
          />
          {licenseLocked && (
            <Lock
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          )}
        </div>
        <p
          id="medical_license_number-hint"
          className="mt-1.5 text-xs leading-5 text-slate-500"
        >
          {licenseHint}
        </p>
        {errors.medical_license_number && (
          <p id="medical_license_number-error" className={errorTextClassName}>
            {errors.medical_license_number.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="specialty_id" className={labelClassName}>
            {doctorMessages.profile.specialtyLabel}
          </label>
          <select
            id="specialty_id"
            disabled={specialtiesQuery.isPending}
            aria-invalid={errors.specialty_id ? 'true' : 'false'}
            aria-describedby={
              errors.specialty_id
                ? 'specialty_id-error'
                : specialtiesQuery.isError
                  ? 'specialty_id-hint'
                  : undefined
            }
            {...register('specialty_id')}
            className={cn(
              selectClassName,
              'mt-1.5 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400',
              errors.specialty_id && inputErrorClassName,
            )}
          >
            {!currentSpecialty && (
              <option value="">
                {doctorMessages.profile.specialtyPlaceholder}
              </option>
            )}
            {specialtyOptions.map((specialty) => (
              <option key={specialty.id} value={specialty.id}>
                {specialty.name}
              </option>
            ))}
          </select>
          {specialtiesQuery.isPending && (
            <p className="mt-1.5 text-sm text-slate-500">
              {doctorMessages.profile.specialtyLoading}
            </p>
          )}
          {specialtiesQuery.isError && (
            <p
              id="specialty_id-hint"
              className="mt-1.5 text-sm text-amber-700"
            >
              {doctorMessages.profile.specialtyError}
            </p>
          )}
          {errors.specialty_id && (
            <p id="specialty_id-error" className={errorTextClassName}>
              {errors.specialty_id.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="consultation_fee" className={labelClassName}>
            {doctorMessages.profile.consultationFeeLabel}
          </label>
          <div className="relative mt-1.5">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-medium text-slate-500">
              $
            </span>
            <input
              id="consultation_fee"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder={doctorMessages.profile.consultationFeePlaceholder}
              aria-invalid={errors.consultation_fee ? 'true' : 'false'}
              aria-describedby={
                errors.consultation_fee
                  ? 'consultation_fee-error'
                  : 'consultation_fee-hint'
              }
              {...register('consultation_fee')}
              className={cn(
                inputBaseClassName,
                errors.consultation_fee
                  ? inputErrorClassName
                  : inputDefaultClassName,
                'pl-7 pr-14',
              )}
            />
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs font-semibold text-slate-400">
              USD
            </span>
          </div>
          <p
            id="consultation_fee-hint"
            className="mt-1.5 text-xs text-slate-500"
          >
            {doctorMessages.profile.consultationFeeHint}
          </p>
          {errors.consultation_fee && (
            <p id="consultation_fee-error" className={errorTextClassName}>
              {errors.consultation_fee.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="bio" className={labelClassName}>
          {doctorMessages.profile.bioLabel}
        </label>
        <textarea
          id="bio"
          rows={5}
          placeholder={doctorMessages.profile.bioPlaceholder}
          aria-invalid={errors.bio ? 'true' : 'false'}
          aria-describedby={errors.bio ? 'bio-error' : undefined}
          {...register('bio')}
          className={cn(
            inputBaseClassName,
            errors.bio ? inputErrorClassName : inputDefaultClassName,
            'mt-1.5 min-h-32 resize-y',
          )}
        />
        {errors.bio && (
          <p id="bio-error" className={errorTextClassName}>
            {errors.bio.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSaving}
        aria-busy={isSaving}
        className={primaryButtonClassName}
      >
        {isSaving && (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        )}
        {isSaving
          ? doctorMessages.profile.saving
          : isCreate
            ? doctorMessages.profile.createButton
            : doctorMessages.profile.save}
      </button>
    </form>
  )
}

function DoctorProfileSkeleton() {
  return (
    <div aria-busy="true" className="space-y-4">
      <span role="status" aria-live="polite" className="sr-only">
        {doctorMessages.profile.loading}
      </span>
      <div
        aria-hidden="true"
        className="animate-pulse space-y-4 motion-reduce:animate-none"
      >
        <div className="h-96 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-5 w-48 rounded bg-slate-100" />
          <div className="mt-5 space-y-4">
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-28 rounded-xl bg-slate-100" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function DoctorProfilePage() {
  const { user } = useAuth()
  const profileQuery = useDoctorProfile()
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToastMessage(null), [])

  const isCreateMode = profileQuery.isNotFound
  const profile = profileQuery.data ?? null
  const doctorName =
    user?.full_name?.trim() ||
    `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim() ||
    user?.email ||
    'Doctor'

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {doctorMessages.profile.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {isCreateMode
            ? doctorMessages.profile.createTitle
            : doctorMessages.profile.editTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {isCreateMode
            ? doctorMessages.profile.createDescription
            : doctorMessages.profile.editDescription}
        </p>
      </header>

      {profileQuery.isPending ? (
        <DoctorProfileSkeleton />
      ) : profileQuery.isError ? (
        <DashboardErrorState
          title={doctorMessages.profile.errorTitle}
          message={getApiErrorMessage(
            profileQuery.error,
            doctorMessages.profile.errorFallback,
          )}
          retryLabel={doctorMessages.profile.retry}
          onRetry={() => {
            void profileQuery.refetch()
          }}
        />
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            {doctorMessages.profile.formHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isCreateMode
              ? doctorMessages.profile.createFormDescription
              : doctorMessages.profile.formDescription}
          </p>
          <div className="mt-6">
            <DoctorProfileForm
              key={profile ? `profile-${profile.id}` : 'create'}
              profile={profile}
              doctorName={doctorName}
              onSuccess={setToastMessage}
            />
          </div>
        </section>
      )}

      <Toast message={toastMessage} onDismiss={dismissToast} />
    </div>
  )
}
