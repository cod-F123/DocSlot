import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock, Info, XCircle } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { cn } from '../../../lib/utils'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from '../../doctors/components/doctorStyles'
import { useDoctorProfile } from '../../doctors/hooks/useDoctorProfile'
import type { DoctorDetail } from '../../doctors/types'
import { formatDateTime } from '../../doctors/utils/doctorProfileFormat'
import { appointmentsMessages } from '../appointmentsMessages'
import { isApiNotFoundError } from '../api/appointmentsApi'
import { AppointmentSummary } from '../components/AppointmentSummary'
import { BookingErrorState } from '../components/BookingErrorState'
import { useAppointmentDetail } from '../hooks/useAppointmentDetail'
import type { AppointmentDetail } from '../types'
import {
  getAppointmentStatusLabel,
  isConfirmedAppointmentStatus,
} from '../utils/appointmentStatus'

const messages = appointmentsMessages.success

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function parseTrackingCode(value: string | null): string | null {
  if (!value) {
    return null
  }

  const trimmed = value.trim()
  return UUID_PATTERN.test(trimmed) ? trimmed : null
}

function getBannerStyles(status: string): {
  container: string
  iconContainer: string
  heading: string
  description: string
} {
  if (isConfirmedAppointmentStatus(status)) {
    return {
      container: 'border-emerald-200 bg-emerald-50',
      iconContainer: 'bg-emerald-100 text-emerald-700',
      heading: 'text-emerald-900',
      description: 'text-emerald-800',
    }
  }

  if (status === 'PENDING') {
    return {
      container: 'border-blue-200 bg-blue-50',
      iconContainer: 'bg-blue-100 text-blue-700',
      heading: 'text-blue-900',
      description: 'text-blue-800',
    }
  }

  if (status.startsWith('CANCELLED')) {
    return {
      container: 'border-rose-200 bg-rose-50',
      iconContainer: 'bg-rose-100 text-rose-700',
      heading: 'text-rose-900',
      description: 'text-rose-800',
    }
  }

  return {
    container: 'border-slate-200 bg-slate-50',
    iconContainer: 'bg-slate-100 text-slate-600',
    heading: 'text-slate-900',
    description: 'text-slate-600',
  }
}

function getStatusBadgeStyles(status: string): string {
  if (isConfirmedAppointmentStatus(status)) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }

  if (status === 'PENDING') {
    return 'border-amber-200 bg-amber-50 text-amber-800'
  }

  if (status.startsWith('CANCELLED')) {
    return 'border-rose-200 bg-rose-50 text-rose-700'
  }

  return 'border-slate-200 bg-slate-50 text-slate-600'
}

function getSuccessHeading(status: string): {
  title: string
  description: string
} {
  if (status === 'CONFIRMED') {
    return {
      title: messages.titleConfirmed,
      description: messages.descriptionConfirmed,
    }
  }

  if (status === 'PENDING') {
    return {
      title: messages.title,
      description: messages.description,
    }
  }

  return {
    title: messages.titleDefault,
    description: messages.descriptionDefault,
  }
}

function StatusIcon({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  if (isConfirmedAppointmentStatus(status)) {
    return <CheckCircle2 className={className} aria-hidden="true" />
  }

  if (status === 'PENDING') {
    return <Clock className={className} aria-hidden="true" />
  }

  if (status.startsWith('CANCELLED')) {
    return <XCircle className={className} aria-hidden="true" />
  }

  return <Info className={className} aria-hidden="true" />
}

function SuccessLoadingState() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <span role="status" aria-live="polite" className="sr-only">
        {messages.loadingTitle}. {messages.loadingDescription}
      </span>
      <div
        aria-hidden="true"
        className="animate-pulse space-y-6 motion-reduce:animate-none"
      >
        <div className="space-y-3">
          <div className="h-4 w-20 rounded bg-slate-100" />
          <div className="h-8 w-72 max-w-full rounded bg-slate-100" />
          <div className="h-4 w-96 max-w-full rounded bg-slate-100" />
        </div>

        <div className="h-28 rounded-2xl bg-slate-100" />

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="h-6 w-48 rounded bg-slate-100" />
          <div className="mt-5 flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-slate-100" />
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-slate-100" />
              <div className="h-3 w-24 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="h-20 rounded-xl bg-slate-100" />
            <div className="h-20 rounded-xl bg-slate-100" />
            <div className="h-20 rounded-xl bg-slate-100 sm:col-span-2" />
          </div>
        </div>

        <div className="h-40 rounded-2xl bg-slate-100" />
      </div>
    </div>
  )
}

interface AppointmentSuccessContentProps {
  appointment: AppointmentDetail
  doctor: DoctorDetail | null
  doctorPending: boolean
}

function AppointmentSuccessContent({
  appointment,
  doctor,
  doctorPending,
}: AppointmentSuccessContentProps) {
  const status = appointment.status
  const statusLabel = getAppointmentStatusLabel(status)
  const { title, description } = getSuccessHeading(status)
  const bannerStyles = getBannerStyles(status)
  const patientName = appointment.patient
    ? `${appointment.patient.firstName} ${appointment.patient.lastName}`.trim()
    : ''
  const bookedOn = formatDateTime(appointment.createdAt)
  const doctorId = appointment.timeSlot?.doctorId ?? null
  const doctorProfilePath =
    doctorId !== null ? `/doctors/${doctorId}` : null

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {messages.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {description}
        </p>
      </header>

      <div
        role="status"
        aria-live="polite"
        className={cn(
          'flex items-start gap-3 rounded-2xl border p-5 sm:p-6',
          bannerStyles.container,
        )}
      >
        <span
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
            bannerStyles.iconContainer,
          )}
        >
          <StatusIcon status={status} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className={cn('text-base font-semibold', bannerStyles.heading)}>
            {statusLabel}
          </h2>
          <p
            className={cn(
              'mt-1 text-sm leading-6',
              bannerStyles.description,
            )}
          >
            {description}
          </p>
        </div>
      </div>

      {appointment.timeSlot ? (
        doctorPending ? (
          <div
            aria-hidden="true"
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm motion-reduce:animate-none sm:p-7"
          >
            <div className="h-6 w-48 rounded bg-slate-100" />
            <div className="mt-5 flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-slate-100" />
              <div className="space-y-2">
                <div className="h-4 w-40 rounded bg-slate-100" />
                <div className="h-3 w-24 rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="h-20 rounded-xl bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100" />
              <div className="h-20 rounded-xl bg-slate-100 sm:col-span-2" />
            </div>
          </div>
        ) : (
          <AppointmentSummary
            doctor={doctor}
            slot={appointment.timeSlot}
            heading={messages.summaryHeading}
          />
        )
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            {messages.summaryHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {messages.slotUnavailable}
          </p>
        </section>
      )}

      <section
        aria-labelledby="booking-details-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
      >
        <h2
          id="booking-details-heading"
          className="text-lg font-semibold tracking-tight text-slate-900"
        >
          {messages.detailsHeading}
        </h2>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {messages.statusLabel}
            </dt>
            <dd className="mt-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
                  getStatusBadgeStyles(status),
                )}
              >
                <StatusIcon status={status} className="h-3.5 w-3.5" />
                {statusLabel}
              </span>
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {messages.trackingCodeLabel}
            </dt>
            <dd className="mt-2 break-all font-mono text-xs font-medium text-slate-900">
              {appointment.trackingCode}
            </dd>
          </div>

          {patientName && (
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {messages.patientLabel}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">
                {patientName}
              </dd>
            </div>
          )}

          {bookedOn && (
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {messages.bookedOnLabel}
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-slate-900">
                {bookedOn}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm leading-6 text-blue-900">
        <Info
          className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
          aria-hidden="true"
        />
        <p>{messages.paymentNote}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/appointments" className={primaryButtonClassName}>
          {appointmentsMessages.common.viewAppointments}
        </Link>
        {doctorProfilePath && (
          <Link to={doctorProfilePath} className={secondaryButtonClassName}>
            {messages.viewDoctorProfile}
          </Link>
        )}
        <Link to="/doctors" className={secondaryButtonClassName}>
          {appointmentsMessages.common.backToDoctors}
        </Link>
      </div>
    </div>
  )
}

export function AppointmentSuccessPage() {
  const [searchParams] = useSearchParams()
  const trackingCode = parseTrackingCode(searchParams.get('tracking_code'))
  const appointmentQuery = useAppointmentDetail(trackingCode)
  const appointment = appointmentQuery.data ?? null
  const doctorId = appointment?.timeSlot?.doctorId ?? null
  const doctorQuery = useDoctorProfile(doctorId)

  if (trackingCode === null) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <BookingErrorState
          title={messages.invalidTrackingTitle}
          message={messages.invalidTrackingDescription}
          tone="warning"
          headingLevel="h1"
          actions={[
            {
              label: appointmentsMessages.common.viewAppointments,
              to: '/appointments',
              variant: 'primary',
            },
            {
              label: appointmentsMessages.common.backToDoctors,
              to: '/doctors',
            },
          ]}
        />
      </div>
    )
  }

  if (appointmentQuery.isPending) {
    return <SuccessLoadingState />
  }

  if (appointmentQuery.isError) {
    if (isApiNotFoundError(appointmentQuery.error)) {
      return (
        <div className="mx-auto w-full max-w-2xl">
          <BookingErrorState
            title={messages.notFoundTitle}
            message={messages.notFoundDescription}
            tone="warning"
            headingLevel="h1"
            actions={[
              {
                label: appointmentsMessages.common.viewAppointments,
                to: '/appointments',
                variant: 'primary',
              },
              {
                label: appointmentsMessages.common.backToDoctors,
                to: '/doctors',
              },
            ]}
          />
        </div>
      )
    }

    return (
      <div className="mx-auto w-full max-w-2xl">
        <BookingErrorState
          title={messages.errorTitle}
          message={getApiErrorMessage(
            appointmentQuery.error,
            messages.errorFallback,
          )}
          headingLevel="h1"
          actions={[
            {
              label: appointmentsMessages.common.retry,
              onClick: () => {
                void appointmentQuery.refetch()
              },
              variant: 'primary',
            },
            {
              label: appointmentsMessages.common.viewAppointments,
              to: '/appointments',
            },
          ]}
        />
      </div>
    )
  }

  if (!appointment) {
    return <SuccessLoadingState />
  }

  return (
    <AppointmentSuccessContent
      appointment={appointment}
      doctor={doctorQuery.data ?? null}
      doctorPending={doctorId !== null && doctorQuery.isPending}
    />
  )
}
