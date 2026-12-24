import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarCheck,
  CalendarX2,
  Clock3,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { useAuth } from '../../auth/context/authContext'
import { AppointmentListSkeleton } from '../../dashboard/components/AppointmentListSkeleton'
import { DashboardEmptyState } from '../../dashboard/components/DashboardEmptyState'
import { DashboardErrorState } from '../../dashboard/components/DashboardErrorState'
import { secondaryButtonClassName } from '../../doctors/components/doctorStyles'
import {
  formatDateKey,
  formatTime,
  isSlotInPast,
} from '../../doctors/utils/doctorProfileFormat'
import { doctorMessages } from '../doctorMessages'
import { DoctorAppointmentRow } from '../components/DoctorAppointmentRow'
import { DoctorAppointmentStatusBadge } from '../components/DoctorAppointmentStatusBadge'
import { DoctorStatCard } from '../components/DoctorStatCard'
import { useDoctorAppointments } from '../hooks/useDoctorAppointments'
import { useDoctorProfile } from '../hooks/useDoctorProfile'
import {
  isCancelledAppointmentStatus,
  isUpcomingDoctorAppointment,
} from '../utils/appointmentGrouping'
import { getPatientDisplayName } from '../utils/patientDisplayName'

const PREVIEW_LIMIT = 5

export function DoctorDashboardPage() {
  const { user } = useAuth()
  const profileQuery = useDoctorProfile()
  const appointmentsQuery = useDoctorAppointments()

  const profile = profileQuery.data
  const data = appointmentsQuery.data
  const now = new Date()
  const todayKey = formatDateKey(now)

  const items = data?.items ?? []
  const todayAppointments = items.filter(
    (appointment) =>
      appointment.timeSlot.date === todayKey &&
      !isCancelledAppointmentStatus(appointment.status),
  )
  const upcomingAppointments = items.filter((appointment) =>
    isUpcomingDoctorAppointment(appointment, now),
  )
  const nextPatient = todayAppointments
    .filter(
      (appointment) =>
        (appointment.status === 'PENDING' ||
          appointment.status === 'CONFIRMED') &&
        !isSlotInPast(appointment.timeSlot, now),
    )
    .sort((first, second) =>
      first.timeSlot.startTime.localeCompare(second.timeSlot.startTime),
    )[0]
  const recentAppointments = items.slice(0, PREVIEW_LIMIT)

  const displayName =
    user?.first_name?.trim() || user?.full_name?.trim() || ''
  const greeting = displayName
    ? doctorMessages.dashboard.greetingWithName(displayName)
    : doctorMessages.dashboard.greeting

  const verificationBadge = profileQuery.isPending ? (
    <span
      aria-hidden="true"
      className="inline-block h-7 w-28 animate-pulse rounded-full bg-slate-100 motion-reduce:animate-none"
    />
  ) : profile ? (
    profile.isVerified ? (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        {doctorMessages.dashboard.verifiedValue}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">
        <ShieldAlert className="h-4 w-4" aria-hidden="true" />
        {doctorMessages.dashboard.pendingValue}
      </span>
    )
  ) : (
    <span className="text-sm text-slate-500">
      {doctorMessages.dashboard.statusUnavailable}
    </span>
  )

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {doctorMessages.dashboard.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {greeting}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {doctorMessages.dashboard.description}
        </p>
      </header>

      {appointmentsQuery.isPending ? (
        <div aria-busy="true" className="space-y-8">
          <span role="status" aria-live="polite" className="sr-only">
            {doctorMessages.dashboard.loading}
          </span>
          <div
            aria-hidden="true"
            className="grid animate-pulse gap-4 motion-reduce:animate-none sm:grid-cols-3"
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="h-4 w-32 rounded bg-slate-100" />
                <div className="mt-4 h-8 w-16 rounded bg-slate-100" />
              </div>
            ))}
          </div>
          <AppointmentListSkeleton count={3} />
        </div>
      ) : appointmentsQuery.isError ? (
        <DashboardErrorState
          title={doctorMessages.dashboard.errorTitle}
          message={getApiErrorMessage(
            appointmentsQuery.error,
            doctorMessages.dashboard.errorFallback,
          )}
          retryLabel={doctorMessages.dashboard.retry}
          onRetry={() => {
            void appointmentsQuery.refetch()
          }}
        />
      ) : data ? (
        <>
          <section aria-labelledby="doctor-stats-heading">
            <h2 id="doctor-stats-heading" className="sr-only">
              {doctorMessages.dashboard.statsHeading}
            </h2>
            <dl className="grid gap-4 sm:grid-cols-3">
              <DoctorStatCard
                label={doctorMessages.dashboard.todayAppointments}
                icon={CalendarCheck}
                tone="blue"
                value={todayAppointments.length}
                hint={
                  !data.isComplete
                    ? doctorMessages.dashboard.partialData
                    : undefined
                }
              />
              <DoctorStatCard
                label={doctorMessages.dashboard.upcomingAppointments}
                icon={Clock3}
                tone="emerald"
                value={upcomingAppointments.length}
                hint={
                  !data.isComplete
                    ? doctorMessages.dashboard.partialData
                    : undefined
                }
              />
              <DoctorStatCard
                label={doctorMessages.dashboard.verificationStatus}
                icon={ShieldCheck}
                tone={
                  profile?.isVerified ? 'emerald' : profile ? 'amber' : 'slate'
                }
                badge={verificationBadge}
              />
            </dl>
          </section>

          {!data.isComplete && (
            <p
              role="status"
              className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900"
            >
              {doctorMessages.dashboard.incompleteNotice(
                data.items.length,
                data.count,
              )}
            </p>
          )}

          {nextPatient && (
            <section
              aria-labelledby="next-patient-heading"
              className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                    {doctorMessages.dashboard.nextPatientHeading}
                  </p>
                  <h2
                    id="next-patient-heading"
                    className="mt-2 text-xl font-semibold tracking-tight text-slate-900"
                  >
                    {getPatientDisplayName(nextPatient.patient)}
                  </h2>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-600">
                    <Clock3
                      className="h-4 w-4 text-blue-600"
                      aria-hidden="true"
                    />
                    {doctorMessages.dashboard.nextPatientAt(
                      formatTime(nextPatient.timeSlot.startTime),
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <DoctorAppointmentStatusBadge status={nextPatient.status} />
                  <Link
                    to="/doctor/appointments"
                    className={secondaryButtonClassName}
                  >
                    {doctorMessages.dashboard.viewAll}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          )}

          <section aria-labelledby="recent-appointments-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="recent-appointments-heading"
                className="text-lg font-semibold tracking-tight text-slate-900"
              >
                {doctorMessages.dashboard.recentHeading}
              </h2>
              {items.length > 0 && (
                <Link
                  to="/doctor/appointments"
                  className={secondaryButtonClassName}
                >
                  {doctorMessages.dashboard.viewAll}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            {recentAppointments.length > 0 ? (
              <ul role="list" className="mt-4 space-y-4">
                {recentAppointments.map((appointment) => (
                  <li key={appointment.trackingCode}>
                    <DoctorAppointmentRow appointment={appointment} compact />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4">
                <DashboardEmptyState
                  icon={CalendarX2}
                  title={doctorMessages.dashboard.emptyTitle}
                  description={doctorMessages.dashboard.emptyDescription}
                />
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
