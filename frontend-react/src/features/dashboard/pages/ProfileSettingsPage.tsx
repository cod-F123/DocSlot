import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { getApiErrorMessage, getApiFieldErrors } from '../../../api/errors'
import { cn } from '../../../lib/utils'
import type { AccountProfile } from '../../../types/auth'
import { useAuth } from '../../auth/context/authContext'
import {
  errorTextClassName,
  inputBaseClassName,
  inputDefaultClassName,
  inputErrorClassName,
  labelClassName,
} from '../../auth/components/formStyles'
import { primaryButtonClassName } from '../../doctors/components/doctorStyles'
import { dashboardMessages } from '../dashboardMessages'
import { DashboardErrorState } from '../components/DashboardErrorState'
import {
  useAccountProfile,
  useUpdateAccountProfile,
} from '../hooks/useAccountProfile'
import {
  profileSchema,
  type ProfileFormValues,
} from '../utils/profileSchema'

function ProfileForm({ profile }: { profile: AccountProfile }) {
  const updateProfile = useUpdateAccountProfile()
  const [formError, setFormError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: profile.first_name,
      last_name: profile.last_name,
    },
  })

  const onSubmit = async (values: ProfileFormValues) => {
    setFormError(null)
    setSuccessMessage(null)

    try {
      const updated = await updateProfile.mutateAsync(values)
      reset({
        first_name: updated.first_name,
        last_name: updated.last_name,
      })
      setSuccessMessage(dashboardMessages.profile.success)
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error)
      const unmappedMessages: string[] = []
      let hasFieldError = false

      for (const [field, message] of Object.entries(fieldErrors)) {
        if (field === 'first_name' || field === 'last_name') {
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
            dashboardMessages.profile.saveErrorFallback,
          ),
        )
      }
    }
  }

  const isSaving = isSubmitting || updateProfile.isPending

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

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <p>{successMessage}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="first_name" className={labelClassName}>
            {dashboardMessages.profile.firstNameLabel}
          </label>
          <input
            id="first_name"
            type="text"
            autoComplete="given-name"
            placeholder={dashboardMessages.profile.firstNamePlaceholder}
            aria-invalid={errors.first_name ? 'true' : 'false'}
            aria-describedby={
              errors.first_name ? 'first_name-error' : undefined
            }
            {...register('first_name')}
            className={cn(
              inputBaseClassName,
              errors.first_name
                ? inputErrorClassName
                : inputDefaultClassName,
              'mt-1.5',
            )}
          />
          {errors.first_name && (
            <p id="first_name-error" className={errorTextClassName}>
              {errors.first_name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="last_name" className={labelClassName}>
            {dashboardMessages.profile.lastNameLabel}
          </label>
          <input
            id="last_name"
            type="text"
            autoComplete="family-name"
            placeholder={dashboardMessages.profile.lastNamePlaceholder}
            aria-invalid={errors.last_name ? 'true' : 'false'}
            aria-describedby={
              errors.last_name ? 'last_name-error' : undefined
            }
            {...register('last_name')}
            className={cn(
              inputBaseClassName,
              errors.last_name ? inputErrorClassName : inputDefaultClassName,
              'mt-1.5',
            )}
          />
          {errors.last_name && (
            <p id="last_name-error" className={errorTextClassName}>
              {errors.last_name.message}
            </p>
          )}
        </div>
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
          ? dashboardMessages.profile.saving
          : dashboardMessages.profile.save}
      </button>
    </form>
  )
}

export function ProfileSettingsPage() {
  const { user } = useAuth()
  const profileQuery = useAccountProfile()
  const profile = profileQuery.data

  const roleLabel = user?.role
    ? dashboardMessages.profile.roleLabels[user.role]
    : dashboardMessages.profile.notSet

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {dashboardMessages.profile.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {dashboardMessages.profile.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {dashboardMessages.profile.description}
        </p>
      </header>

      {profileQuery.isPending ? (
        <div aria-busy="true" className="space-y-4">
          <span role="status" aria-live="polite" className="sr-only">
            {dashboardMessages.profile.loading}
          </span>
          <div
            aria-hidden="true"
            className="animate-pulse space-y-4 motion-reduce:animate-none"
          >
            <div className="h-40 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="h-5 w-48 rounded bg-slate-100" />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="h-14 rounded-xl bg-slate-100" />
                <div className="h-14 rounded-xl bg-slate-100" />
              </div>
            </div>
            <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="h-5 w-40 rounded bg-slate-100" />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="h-16 rounded-xl bg-slate-100" />
                <div className="h-16 rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        </div>
      ) : profileQuery.isError ? (
        <DashboardErrorState
          title={dashboardMessages.profile.errorTitle}
          message={getApiErrorMessage(
            profileQuery.error,
            dashboardMessages.profile.loadErrorFallback,
          )}
          retryLabel={dashboardMessages.profile.retry}
          onRetry={() => {
            void profileQuery.refetch()
          }}
        />
      ) : profile ? (
        <>
          <section
            aria-labelledby="account-info-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
          >
            <h2
              id="account-info-heading"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              {dashboardMessages.profile.accountInfoHeading}
            </h2>

            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Mail
                    className="h-4 w-4 text-blue-600"
                    aria-hidden="true"
                  />
                  {dashboardMessages.profile.emailLabel}
                </dt>
                <dd className="mt-1.5 break-all text-sm font-medium text-slate-900">
                  {profile.email}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <ShieldCheck
                    className="h-4 w-4 text-blue-600"
                    aria-hidden="true"
                  />
                  {dashboardMessages.profile.roleLabel}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-slate-900">
                  {roleLabel}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <UserRound
                    className="h-4 w-4 text-blue-600"
                    aria-hidden="true"
                  />
                  {dashboardMessages.profile.fullNameLabel}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-slate-900">
                  {profile.full_name || dashboardMessages.profile.notSet}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              {dashboardMessages.profile.readOnlyNote}
            </p>
          </section>

          <section
            aria-labelledby="edit-profile-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
          >
            <h2
              id="edit-profile-heading"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              {dashboardMessages.profile.editHeading}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {dashboardMessages.profile.editDescription}
            </p>
            <div className="mt-5">
              <ProfileForm profile={profile} />
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}
