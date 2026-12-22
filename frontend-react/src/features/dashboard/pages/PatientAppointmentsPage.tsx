import { useRef, useState, type KeyboardEvent } from 'react'
import { CalendarPlus, CalendarX2, History } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { cn } from '../../../lib/utils'
import { focusRing } from '../../doctors/components/doctorStyles'
import { dashboardMessages } from '../dashboardMessages'
import { AppointmentListItem } from '../components/AppointmentListItem'
import { AppointmentListSkeleton } from '../components/AppointmentListSkeleton'
import { DashboardEmptyState } from '../components/DashboardEmptyState'
import { DashboardErrorState } from '../components/DashboardErrorState'
import { DashboardSummaryCards } from '../components/DashboardSummaryCards'
import { usePatientAppointments } from '../hooks/usePatientAppointments'
import { groupPatientAppointments } from '../utils/appointmentGrouping'

type AppointmentTab = 'upcoming' | 'past'

export function PatientAppointmentsPage() {
  const appointmentsQuery = usePatientAppointments()
  const [activeTab, setActiveTab] = useState<AppointmentTab>('upcoming')
  const tabRefs = useRef<Record<AppointmentTab, HTMLButtonElement | null>>({
    upcoming: null,
    past: null,
  })

  const data = appointmentsQuery.data
  const grouped = data
    ? groupPatientAppointments(data.items)
    : { upcoming: [], past: [] }
  const showCounts = data?.isComplete ?? false

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return
    }

    event.preventDefault()
    const nextTab: AppointmentTab =
      activeTab === 'upcoming' ? 'past' : 'upcoming'
    setActiveTab(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {dashboardMessages.appointments.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {dashboardMessages.appointments.pageTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {dashboardMessages.appointments.pageDescription}
        </p>
      </header>

      {appointmentsQuery.isPending ? (
        <div aria-busy="true">
          <AppointmentListSkeleton
            count={4}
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
              upcoming={showCounts ? grouped.upcoming.length : null}
              past={showCounts ? grouped.past.length : null}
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

            <div>
              <div
                role="tablist"
                aria-label={dashboardMessages.appointments.tabsLabel}
                className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
              >
                <button
                  ref={(node) => {
                    tabRefs.current.upcoming = node
                  }}
                  type="button"
                  role="tab"
                  id="appointments-tab-upcoming"
                  aria-selected={activeTab === 'upcoming'}
                  aria-controls="appointments-panel-upcoming"
                  tabIndex={activeTab === 'upcoming' ? 0 : -1}
                  onClick={() => setActiveTab('upcoming')}
                  onKeyDown={handleTabKeyDown}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none',
                    focusRing,
                    activeTab === 'upcoming'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )}
                >
                  {dashboardMessages.appointments.tabUpcoming}
                  {showCounts && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 text-xs',
                        activeTab === 'upcoming'
                          ? 'bg-blue-500 text-white'
                          : 'bg-slate-100 text-slate-600',
                      )}
                    >
                      {grouped.upcoming.length}
                    </span>
                  )}
                </button>

                <button
                  ref={(node) => {
                    tabRefs.current.past = node
                  }}
                  type="button"
                  role="tab"
                  id="appointments-tab-past"
                  aria-selected={activeTab === 'past'}
                  aria-controls="appointments-panel-past"
                  tabIndex={activeTab === 'past' ? 0 : -1}
                  onClick={() => setActiveTab('past')}
                  onKeyDown={handleTabKeyDown}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none',
                    focusRing,
                    activeTab === 'past'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                  )}
                >
                  {dashboardMessages.appointments.tabPast}
                  {showCounts && (
                    <span
                      className={cn(
                        'rounded-full px-1.5 text-xs',
                        activeTab === 'past'
                          ? 'bg-blue-500 text-white'
                          : 'bg-slate-100 text-slate-600',
                      )}
                    >
                      {grouped.past.length}
                    </span>
                  )}
                </button>
              </div>

              <div
                role="tabpanel"
                id="appointments-panel-upcoming"
                aria-labelledby="appointments-tab-upcoming"
                hidden={activeTab !== 'upcoming'}
                tabIndex={0}
                className="mt-6 focus:outline-none"
              >
                {grouped.upcoming.length > 0 ? (
                  <ul role="list" className="space-y-4">
                    {grouped.upcoming.map((appointment) => (
                      <li key={appointment.trackingCode}>
                        <AppointmentListItem appointment={appointment} />
                      </li>
                    ))}
                  </ul>
                ) : (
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
                )}
              </div>

              <div
                role="tabpanel"
                id="appointments-panel-past"
                aria-labelledby="appointments-tab-past"
                hidden={activeTab !== 'past'}
                tabIndex={0}
                className="mt-6 focus:outline-none"
              >
                {grouped.past.length > 0 ? (
                  <ul role="list" className="space-y-4">
                    {grouped.past.map((appointment) => (
                      <li key={appointment.trackingCode}>
                        <AppointmentListItem appointment={appointment} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <DashboardEmptyState
                    icon={History}
                    title={dashboardMessages.appointments.emptyPastTitle}
                    description={
                      dashboardMessages.appointments.emptyPastDescription
                    }
                  />
                )}
              </div>
            </div>
          </>
        )
      ) : null}
    </div>
  )
}
