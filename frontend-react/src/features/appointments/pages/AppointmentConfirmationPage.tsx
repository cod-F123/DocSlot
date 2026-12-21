import { useRef, useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { ArrowLeft, CalendarCheck, Info } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { cn } from '../../../lib/utils'
import { useAuth } from '../../auth/context/authContext'
import { isDoctorNotFoundError } from '../../doctors/api/doctorDetailApi'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from '../../doctors/components/doctorStyles'
import { useDoctorProfile } from '../../doctors/hooks/useDoctorProfile'
import { isSlotAvailable } from '../../doctors/utils/doctorProfileFormat'
import { appointmentsMessages } from '../appointmentsMessages'
import { isApiNotFoundError } from '../api/appointmentsApi'
import { AppointmentSummary } from '../components/AppointmentSummary'
import {
  BookingErrorState,
  type BookingErrorAction,
} from '../components/BookingErrorState'
import { useAppointmentSlot } from '../hooks/useAppointmentSlot'
import { useCreateAppointment } from '../hooks/useCreateAppointment'
import {
  classifyBookingError,
  type BookingErrorInfo,
  type BookingErrorKind,
} from '../utils/bookingError'

const messages = appointmentsMessages.confirmation

function parsePositiveInteger(value: string | null): number | null {
  if (!value || !/^\d+$/.test(value)) {
    return null
  }

  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

function getBookingErrorTitle(kind: BookingErrorKind): string {
  switch (kind) {
    case 'slot-conflict':
      return messages.slotUnavailableTitle
    case 'authentication':
      return messages.authenticationTitle
    case 'validation':
      return messages.validationTitle
    case 'forbidden':
      return messages.forbiddenTitle
    case 'not-found':
      return messages.notFoundTitle
    case 'ambiguous':
      return messages.ambiguousTitle
    case 'unknown':
      return messages.unknownTitle
    default:
      return messages.unknownTitle
  }
}

function getBookingErrorActions(
  kind: BookingErrorKind,
  doctorProfilePath: string,
  loginPath: string,
  onRecheck: () => void,
): BookingErrorAction[] {
  switch (kind) {
    case 'slot-conflict':
    case 'validation':
      return [
        {
          label: messages.chooseAnotherTime,
          to: doctorProfilePath,
          variant: 'primary',
        },
        {
          label: messages.actions.checkAvailability,
          onClick: onRecheck,
        },
      ]
    case 'authentication':
      return [
        {
          label: messages.actions.signInAgain,
          to: loginPath,
          variant: 'primary',
        },
        {
          label: appointmentsMessages.common.backToDoctors,
          to: '/doctors',
        },
      ]
    case 'ambiguous':
    case 'unknown':
      return [
        {
          label: messages.actions.checkAppointments,
          to: '/appointments',
          variant: 'primary',
        },
        {
          label: messages.actions.checkAvailability,
          onClick: onRecheck,
        },
      ]
    case 'forbidden':
    case 'not-found':
      return [
        {
          label: appointmentsMessages.common.backToDoctors,
          to: '/doctors',
          variant: 'primary',
        },
      ]
    default:
      return [
        {
          label: appointmentsMessages.common.backToDoctors,
          to: '/doctors',
          variant: 'primary',
        },
      ]
  }
}

function ConfirmationLoadingState() {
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

        <div className="h-20 rounded-2xl bg-slate-100" />
        <div className="h-24 rounded-2xl bg-slate-100" />
      </div>
    </div>
  )
}

export function AppointmentConfirmationPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const slotId = parsePositiveInteger(searchParams.get('slot_id'))
  const urlDoctorId = parsePositiveInteger(searchParams.get('doctor_id'))
  const isDoctorAccount = user?.role === 'DOCTOR'

  const slotQuery = useAppointmentSlot(isDoctorAccount ? null : slotId)
  const slot = slotQuery.data ?? null
  const effectiveDoctorId = slot?.doctorId ?? urlDoctorId
  const doctorQuery = useDoctorProfile(
    isDoctorAccount ? null : effectiveDoctorId,
  )
  const doctor = doctorQuery.data ?? null

  const createAppointment = useCreateAppointment()
  const [bookingError, setBookingError] = useState<BookingErrorInfo | null>(
    null,
  )
  const [needsRecheck, setNeedsRecheck] = useState(false)
  const submitInFlightRef = useRef(false)

  const doctorProfilePath =
    effectiveDoctorId !== null ? `/doctors/${effectiveDoctorId}` : '/doctors'
  const confirmationPath = `${location.pathname}${location.search}${location.hash}`
  const loginPath = `/login?redirect=${encodeURIComponent(confirmationPath)}`

  const handleRecheckAvailability = async () => {
    if (slotQuery.isFetching) {
      return
    }

    const result = await slotQuery.refetch()
    if (result.isSuccess) {
      setNeedsRecheck(false)
      setBookingError(null)
    }
  }

  const handleConfirm = () => {
    if (
      !slot ||
      !isSlotAvailable(slot) ||
      needsRecheck ||
      submitInFlightRef.current ||
      createAppointment.isPending
    ) {
      return
    }

    setBookingError(null)
    submitInFlightRef.current = true

    createAppointment.mutate(
      { timeSlotId: slot.id, doctorId: effectiveDoctorId },
      {
        onSuccess: (appointment) => {
          const params = new URLSearchParams({
            tracking_code: appointment.trackingCode,
          })
          navigate(`/appointments/success?${params.toString()}`, {
            replace: true,
          })
        },
        onError: (error) => {
          const info = classifyBookingError(error)
          setBookingError(info)

          if (info.kind === 'ambiguous' || info.kind === 'unknown') {
            setNeedsRecheck(true)
          }

          if (info.kind === 'slot-conflict' || info.kind === 'validation') {
            void slotQuery.refetch()
          }
        },
        onSettled: () => {
          submitInFlightRef.current = false
        },
      },
    )
  }

  if (slotId === null) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <BookingErrorState
          title={messages.invalidSelectionTitle}
          message={messages.invalidSelectionDescription}
          tone="warning"
          headingLevel="h1"
          actions={[
            {
              label: appointmentsMessages.common.backToDoctors,
              to: '/doctors',
              variant: 'primary',
            },
          ]}
        />
      </div>
    )
  }

  if (isDoctorAccount) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <BookingErrorState
          title={messages.doctorAccountTitle}
          message={messages.doctorAccountDescription}
          tone="warning"
          headingLevel="h1"
          actions={[
            {
              label: appointmentsMessages.common.backToDoctors,
              to: '/doctors',
              variant: 'primary',
            },
          ]}
        />
      </div>
    )
  }

  if (slotQuery.isPending) {
    return <ConfirmationLoadingState />
  }

  if (slotQuery.isError) {
    if (isApiNotFoundError(slotQuery.error)) {
      return (
        <div className="mx-auto w-full max-w-2xl">
          <BookingErrorState
            title={messages.slotUnavailableTitle}
            message={messages.slotUnavailableDescription}
            tone="warning"
            headingLevel="h1"
            actions={[
              {
                label: messages.chooseAnotherTime,
                to: doctorProfilePath,
                variant: 'primary',
              },
              {
                label: messages.actions.checkAvailability,
                onClick: () => {
                  void handleRecheckAvailability()
                },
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
          message={getApiErrorMessage(slotQuery.error, messages.errorFallback)}
          headingLevel="h1"
          actions={[
            {
              label: appointmentsMessages.common.retry,
              onClick: () => {
                void handleRecheckAvailability()
              },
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

  if (!slot || !isSlotAvailable(slot)) {
    return (
      <div className="mx-auto w-full max-w-2xl">
        <BookingErrorState
          title={messages.slotUnavailableTitle}
          message={bookingError?.message ?? messages.slotUnavailableDescription}
          tone="warning"
          headingLevel="h1"
          actions={[
            {
              label: messages.chooseAnotherTime,
              to: doctorProfilePath,
              variant: 'primary',
            },
            {
              label: messages.actions.checkAvailability,
              onClick: () => {
                void handleRecheckAvailability()
              },
            },
          ]}
        />
      </div>
    )
  }

  if (effectiveDoctorId !== null && doctorQuery.isPending) {
    return <ConfirmationLoadingState />
  }

  if (doctorQuery.isError) {
    if (isDoctorNotFoundError(doctorQuery.error)) {
      return (
        <div className="mx-auto w-full max-w-2xl">
          <BookingErrorState
            title={messages.doctorNotFoundTitle}
            message={messages.doctorNotFoundDescription}
            tone="warning"
            headingLevel="h1"
            actions={[
              {
                label: appointmentsMessages.common.backToDoctors,
                to: '/doctors',
                variant: 'primary',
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
            doctorQuery.error,
            messages.doctorErrorFallback,
          )}
          headingLevel="h1"
          actions={[
            {
              label: appointmentsMessages.common.retry,
              onClick: () => {
                void doctorQuery.refetch()
              },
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

  const isBlockingError =
    bookingError?.kind === 'authentication' ||
    bookingError?.kind === 'forbidden' ||
    bookingError?.kind === 'not-found'

  const isConfirmDisabled =
    createAppointment.isPending ||
    needsRecheck ||
    isBlockingError ||
    slotQuery.isFetching ||
    doctorQuery.isFetching ||
    !isSlotAvailable(slot)

  const bookingErrorActions = bookingError
    ? getBookingErrorActions(
        bookingError.kind,
        doctorProfilePath,
        loginPath,
        () => {
          void handleRecheckAvailability()
        },
      )
    : []

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to={doctorProfilePath} className={secondaryButtonClassName}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {effectiveDoctorId !== null
            ? messages.backLink
            : appointmentsMessages.common.backToDoctors}
        </Link>
      </div>

      <div className="space-y-6">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            {messages.eyebrow}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {messages.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {messages.description}
          </p>
        </header>

        <AppointmentSummary doctor={doctor} slot={slot} />

        <div className="flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm leading-6 text-blue-900">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
            aria-hidden="true"
          />
          <p>{messages.notice}</p>
        </div>

        {bookingError && (
          <BookingErrorState
            title={getBookingErrorTitle(bookingError.kind)}
            message={bookingError.message}
            tone={
              bookingError.kind === 'slot-conflict' ||
              bookingError.kind === 'validation'
                ? 'warning'
                : 'error'
            }
            actions={bookingErrorActions}
          />
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-slate-600">
              {messages.confirmHelper}
            </p>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isConfirmDisabled}
              aria-busy={createAppointment.isPending}
              className={cn(primaryButtonClassName, 'w-full sm:w-auto')}
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              {createAppointment.isPending
                ? messages.confirmingButton
                : messages.confirmButton}
            </button>
          </div>
          <span role="status" aria-live="polite" className="sr-only">
            {createAppointment.isPending ? messages.live.confirming : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
