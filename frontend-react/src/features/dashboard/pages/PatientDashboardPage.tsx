import { Link } from 'react-router-dom'
import { ArrowRight, CalendarPlus, CalendarX2, History } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { useAuth } from '../../auth/context/authContext'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from '../../doctors/components/doctorStyles'
import { dashboardMessages } from '../dashboardMessages'
import { AppointmentListItem } from '../components/AppointmentListItem'
import { AppointmentListSkeleton } from '../components/AppointmentListSkeleton'
import { DashboardEmptyState } from '../components/DashboardEmptyState'
import { DashboardErrorState } from '../components/DashboardErrorState'
import { DashboardSummaryCards } from '../components/DashboardSummaryCards'
import { usePatientAppointments } from '../hooks/usePatientAppointments'
import { groupPatientAppointments } from '../utils/appointmentGrouping'

const PREVIEW_LIMIT = 3

export function PatientDashboardPage() {
  const { user } = useAuth()
  const appointmentsQuery = usePatientAppointments()

  const displayName =
    user?.first_name?.trim() || user?.full_name?.trim() || ''
  const greeting = displayName
    ? dashboardMessages.welcome.greetingWithName(displayName)
    : dashboardMessages.welcome.greeting

  const data = appointmentsQuery.data
  const grouped = data
    ? groupPatientAppointments(data.items)
    : { upcoming: [], past: [] }
  const upcomingPreview = grouped.upcoming.slice(0, PREVIEW_LIMIT)
  const pastPreview = grouped.past.slice(0, PREVIEW_LIMIT)

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            {dashboardMessages.welcome.eyebrow}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {greeting}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {dashboardMessages.welcome.description}
          </p>
        </div>

        <Link
          to="/doctors"
          className={`${primaryButtonClassName} shrink-0`}
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          {dashboardMessages.welcome.findDoctors}
        </Link>
      </header>

      {appointmentsQuery.isPending ? (
        <div aria-busy="true" className="space-y-8">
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
          <AppointmentListSkeleton
            count={3}
            label={dashboardMessages.appointments.loading}
          />
        </div>
      ) : appointmentsQuery.isError ? (
        <DashboardErrorState
          title={dashboardMessages.appointments.errorTitle}
          message={getApiErrorMessage(
            appointmentsQuery.error,
            dashboardMessages.appointments.errorFallback,
          )}
          retryLabel={dashboardMessages.appointments.retry}
          onRetry={() => {
            void appointmentsQuery.refetch()
          }}
        />
      ) : data ? (
        data.count === 0 ? (
          <DashboardEmptyState
            icon={CalendarX2}
            title={dashboardMessages.appointments.emptyAllTitle}
            description={dashboardMessages.appointments.emptyAllDescription}
            action={{
              label: dashboardMessages.appointments.findDoctor,
              to: '/doctors',
            }}
          />
        ) : (
          <>
            <DashboardSummaryCards
              total={data.count}
              upcoming={data.isComplete ? grouped.upcoming.length : null}
              past={data.isComplete ? grouped.past.length : null}
            />

            {!data.isComplete && (
              <p
                role="status"
                className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900"
              >
                {dashboardMessages.appointments.incompleteNotice(
                  data.items.length,
                  data.count,
                )}
              </p>
            )}

            <section aria-labelledby="dashboard-upcoming-heading">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="dashboard-upcoming-heading"
                  className="text-lg font-semibold tracking-tight text-slate-900"
                >
                  {dashboardMessages.appointments.overviewHeading}
                </h2>
                <Link
                  to="/appointments"
                  className={secondaryButtonClassName}
                >
                  {dashboardMessages.appointments.viewAll}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {upcomingPreview.length > 0 ? (
                <ul role="list" className="mt-4 space-y-4">
                  {upcomingPreview.map((appointment) => (
                    <li key={appointment.trackingCode}>
                      <AppointmentListItem appointment={appointment} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-4">
                  <DashboardEmptyState
                    icon={CalendarPlus}
                    title={dashboardMessages.appointments.emptyUpcomingTitle}
                    description={
                      dashboardMessages.appointments.emptyUpcomingDescription
                    }
                    action={{
                      label: dashboardMessages.appointments.findDoctor,
                      to: '/doctors',
                    }}
                  />
                </div>
              )}
            </section>

            <section aria-labelledby="dashboard-past-heading">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id="dashboard-past-heading"
                  className="text-lg font-semibold tracking-tight text-slate-900"
                >
                  {dashboardMessages.appointments.pastHeading}
                </h2>
                {pastPreview.length > 0 && (
                  <Link
                    to="/appointments"
                    className={secondaryButtonClassName}
                  >
                    {dashboardMessages.appointments.viewAll}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>

              {pastPreview.length > 0 ? (
                <ul role="list" className="mt-4 space-y-4">
                  {pastPreview.map((appointment) => (
                    <li key={appointment.trackingCode}>
                      <AppointmentListItem appointment={appointment} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-6 text-sm text-slate-600">
                  <History
                    className="h-5 w-5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <p>{dashboardMessages.appointments.emptyPastDescription}</p>
                </div>
              )}
            </section>
          </>
        )
      ) : null}
    </div>
  )
}
