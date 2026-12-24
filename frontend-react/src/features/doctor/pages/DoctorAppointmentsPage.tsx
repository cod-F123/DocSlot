import { useRef, useState, type KeyboardEvent } from 'react'
import {
  CalendarPlus,
  CalendarX2,
  History,
  XCircle,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { cn } from '../../../lib/utils'
import { AppointmentListSkeleton } from '../../dashboard/components/AppointmentListSkeleton'
import { DashboardEmptyState } from '../../dashboard/components/DashboardEmptyState'
import { DashboardErrorState } from '../../dashboard/components/DashboardErrorState'
import { focusRing } from '../../doctors/components/doctorStyles'
import { doctorMessages } from '../doctorMessages'
import { DoctorAppointmentRow } from '../components/DoctorAppointmentRow'
import { useDoctorAppointments } from '../hooks/useDoctorAppointments'
import type { DoctorAppointment } from '../types'
import { groupDoctorAppointments } from '../utils/appointmentGrouping'

type AppointmentTab = 'upcoming' | 'past' | 'cancelled'

const TAB_ORDER: AppointmentTab[] = ['upcoming', 'past', 'cancelled']

interface TabConfig {
  key: AppointmentTab
  label: string
  emptyIcon: LucideIcon
  emptyTitle: string
  emptyDescription: string
}

const TAB_CONFIGS: TabConfig[] = [
  {
    key: 'upcoming',
    label: doctorMessages.appointments.tabUpcoming,
    emptyIcon: CalendarPlus,
    emptyTitle: doctorMessages.appointments.emptyUpcomingTitle,
    emptyDescription: doctorMessages.appointments.emptyUpcomingDescription,
  },
  {
    key: 'past',
    label: doctorMessages.appointments.tabPast,
    emptyIcon: History,
    emptyTitle: doctorMessages.appointments.emptyPastTitle,
    emptyDescription: doctorMessages.appointments.emptyPastDescription,
  },
  {
    key: 'cancelled',
    label: doctorMessages.appointments.tabCancelled,
    emptyIcon: XCircle,
    emptyTitle: doctorMessages.appointments.emptyCancelledTitle,
    emptyDescription: doctorMessages.appointments.emptyCancelledDescription,
  },
]

interface AppointmentTabPanelProps {
  tab: AppointmentTab
  appointments: DoctorAppointment[]
  activeTab: AppointmentTab
  config: TabConfig
}

function AppointmentTabPanel({
  tab,
  appointments,
  activeTab,
  config,
}: AppointmentTabPanelProps) {
  const EmptyIcon = config.emptyIcon

  return (
    <div
      role="tabpanel"
      id={`doctor-appointments-panel-${tab}`}
      aria-labelledby={`doctor-appointments-tab-${tab}`}
      hidden={activeTab !== tab}
      tabIndex={0}
      className="mt-6 focus:outline-none"
    >
      {appointments.length > 0 ? (
        <ul role="list" className="space-y-4">
          {appointments.map((appointment) => (
            <li key={appointment.trackingCode}>
              <DoctorAppointmentRow appointment={appointment} />
            </li>
          ))}
        </ul>
      ) : (
        <DashboardEmptyState
          icon={EmptyIcon}
          title={config.emptyTitle}
          description={config.emptyDescription}
        />
      )}
    </div>
  )
}

export function DoctorAppointmentsPage() {
  const appointmentsQuery = useDoctorAppointments()
  const [activeTab, setActiveTab] = useState<AppointmentTab>('upcoming')
  const tabRefs = useRef<Record<AppointmentTab, HTMLButtonElement | null>>({
    upcoming: null,
    past: null,
    cancelled: null,
  })

  const data = appointmentsQuery.data
  const grouped = data
    ? groupDoctorAppointments(data.items)
    : { upcoming: [], past: [], cancelled: [] }
  const showCounts = data?.isComplete ?? false

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return
    }

    event.preventDefault()
    const currentIndex = TAB_ORDER.indexOf(activeTab)
    const delta = event.key === 'ArrowRight' ? 1 : -1
    const nextTab =
      TAB_ORDER[(currentIndex + delta + TAB_ORDER.length) % TAB_ORDER.length]
    setActiveTab(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {doctorMessages.appointments.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {doctorMessages.appointments.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {doctorMessages.appointments.description}
        </p>
      </header>

      {appointmentsQuery.isPending ? (
        <div aria-busy="true">
          <AppointmentListSkeleton
            count={4}
            label={doctorMessages.appointments.loading}
          />
        </div>
      ) : appointmentsQuery.isError ? (
        <DashboardErrorState
          title={doctorMessages.appointments.errorTitle}
          message={getApiErrorMessage(
            appointmentsQuery.error,
            doctorMessages.appointments.errorFallback,
          )}
          retryLabel={doctorMessages.appointments.retry}
          onRetry={() => {
            void appointmentsQuery.refetch()
          }}
        />
      ) : data ? (
        data.count === 0 ? (
          <DashboardEmptyState
            icon={CalendarX2}
            title={doctorMessages.appointments.emptyAllTitle}
            description={doctorMessages.appointments.emptyAllDescription}
          />
        ) : (
          <>
            {!data.isComplete && (
              <p
                role="status"
                className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900"
              >
                {doctorMessages.appointments.incompleteNotice(
                  data.items.length,
                  data.count,
                )}
              </p>
            )}

            <div>
              <div
                role="tablist"
                aria-label={doctorMessages.appointments.tabsLabel}
                className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
              >
                {TAB_CONFIGS.map((config) => {
                  const isActive = activeTab === config.key
                  const count = grouped[config.key].length

                  return (
                    <button
                      key={config.key}
                      ref={(node) => {
                        tabRefs.current[config.key] = node
                      }}
                      type="button"
                      role="tab"
                      id={`doctor-appointments-tab-${config.key}`}
                      aria-selected={isActive}
                      aria-controls={`doctor-appointments-panel-${config.key}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveTab(config.key)}
                      onKeyDown={handleTabKeyDown}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none',
                        focusRing,
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                      )}
                    >
                      {config.label}
                      {showCounts && (
                        <span
                          className={cn(
                            'rounded-full px-1.5 text-xs',
                            isActive
                              ? 'bg-blue-500 text-white'
                              : 'bg-slate-100 text-slate-600',
                          )}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {TAB_CONFIGS.map((config) => (
                <AppointmentTabPanel
                  key={config.key}
                  tab={config.key}
                  appointments={grouped[config.key]}
                  activeTab={activeTab}
                  config={config}
                />
              ))}
            </div>
          </>
        )
      ) : null}
    </div>
  )
}
