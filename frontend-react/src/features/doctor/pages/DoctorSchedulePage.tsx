import { useCallback, useState } from 'react'
import { CalendarClock, CalendarX2, Plus, UserX } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { Toast } from '../../../components/ui/Toast'
import { cn } from '../../../lib/utils'
import { DashboardEmptyState } from '../../dashboard/components/DashboardEmptyState'
import { DashboardErrorState } from '../../dashboard/components/DashboardErrorState'
import { focusRing } from '../../doctors/components/doctorStyles'
import { doctorMessages } from '../doctorMessages'
import { CreateScheduleModal } from '../components/CreateScheduleModal'
import { ScheduleCard } from '../components/ScheduleCard'
import { ScheduleSlotCard } from '../components/ScheduleSlotCard'
import { useDoctorProfile } from '../hooks/useDoctorProfile'
import {
  useDoctorAvailableSlots,
  useDoctorSchedules,
} from '../hooks/useDoctorSchedule'

function ScheduleSkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true">
      <span role="status" aria-live="polite" className="sr-only">
        {label}
      </span>
      <div
        aria-hidden="true"
        className="animate-pulse space-y-3 motion-reduce:animate-none"
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-16 rounded-xl border border-slate-200 bg-white shadow-sm"
          />
        ))}
      </div>
    </div>
  )
}

export function DoctorSchedulePage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToastMessage(null), [])
  const openCreateModal = useCallback(() => setIsCreateModalOpen(true), [])
  const closeCreateModal = useCallback(() => setIsCreateModalOpen(false), [])

  const profileQuery = useDoctorProfile()
  const schedulesQuery = useDoctorSchedules()
  const profile = profileQuery.data
  const doctorId = profile?.id ?? null
  const slotsQuery = useDoctorAvailableSlots(doctorId)
  const schedules = schedulesQuery.data?.items ?? []
  const slots = slotsQuery.data ?? []

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {doctorMessages.schedule.eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {doctorMessages.schedule.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          {doctorMessages.schedule.description}
        </p>
      </header>

      <section aria-labelledby="working-hours-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="working-hours-heading"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              {doctorMessages.schedule.workingHoursHeading}
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {doctorMessages.schedule.workingHoursDescription}
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            disabled={!profile}
            className={cn(
              focusRing,
              'inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none',
            )}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {doctorMessages.schedule.addSchedule}
          </button>
        </div>

        <div className="mt-4">
          {schedulesQuery.isPending ? (
            <ScheduleSkeleton label={doctorMessages.schedule.loading} />
          ) : schedulesQuery.isError ? (
            <DashboardErrorState
              title={doctorMessages.schedule.errorTitle}
              message={getApiErrorMessage(
                schedulesQuery.error,
                doctorMessages.schedule.errorFallback,
              )}
              retryLabel={doctorMessages.schedule.retry}
              onRetry={() => {
                void schedulesQuery.refetch()
              }}
            />
          ) : schedules.length > 0 ? (
            <ul role="list" className="space-y-3">
              {schedules.map((entry) => (
                <ScheduleCard
                  key={entry.id}
                  entry={entry}
                  onNotify={setToastMessage}
                />
              ))}
            </ul>
          ) : (
            <DashboardEmptyState
              icon={CalendarClock}
              title={doctorMessages.schedule.workingHoursEmptyTitle}
              description={doctorMessages.schedule.workingHoursEmptyDescription}
            />
          )}
        </div>
      </section>

      <section aria-labelledby="available-slots-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="available-slots-heading"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              {doctorMessages.schedule.slotsHeading}
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {doctorMessages.schedule.slotsDescription}
            </p>
          </div>
          {slots.length > 0 && (
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
              {doctorMessages.schedule.slotsCount(slots.length)}
            </span>
          )}
        </div>

        {profile && !profile.isVerified && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
          >
            {doctorMessages.schedule.unverifiedNotice}
          </p>
        )}

        <div className="mt-4">
          {profileQuery.isPending ? (
            <ScheduleSkeleton label={doctorMessages.schedule.slotsLoading} />
          ) : profileQuery.isError ? (
            <DashboardErrorState
              title={doctorMessages.schedule.slotsErrorTitle}
              message={getApiErrorMessage(
                profileQuery.error,
                doctorMessages.schedule.slotsErrorFallback,
              )}
              retryLabel={doctorMessages.schedule.retry}
              onRetry={() => {
                void profileQuery.refetch()
              }}
            />
          ) : profileQuery.isNotFound ? (
            <DashboardEmptyState
              icon={UserX}
              title={doctorMessages.profile.notFoundTitle}
              description={doctorMessages.profile.notFoundDescription}
            />
          ) : slotsQuery.isPending ? (
            <ScheduleSkeleton label={doctorMessages.schedule.slotsLoading} />
          ) : slotsQuery.isError ? (
            <DashboardErrorState
              title={doctorMessages.schedule.slotsErrorTitle}
              message={getApiErrorMessage(
                slotsQuery.error,
                doctorMessages.schedule.slotsErrorFallback,
              )}
              retryLabel={doctorMessages.schedule.retry}
              onRetry={() => {
                void slotsQuery.refetch()
              }}
            />
          ) : slots.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {slots.map((slot) => (
                <ScheduleSlotCard key={slot.id} slot={slot} />
              ))}
            </div>
          ) : (
            <DashboardEmptyState
              icon={CalendarX2}
              title={doctorMessages.schedule.slotsEmptyTitle}
              description={doctorMessages.schedule.slotsEmptyDescription}
            />
          )}
        </div>
      </section>

      <CreateScheduleModal
        open={isCreateModalOpen}
        onClose={closeCreateModal}
        onSuccess={setToastMessage}
      />

      <Toast message={toastMessage} onDismiss={dismissToast} />
    </div>
  )
}
