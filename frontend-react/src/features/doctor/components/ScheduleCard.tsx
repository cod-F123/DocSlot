import { useState } from 'react'
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Loader2,
  Power,
  Trash2,
  XCircle,
} from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { Modal } from '../../../components/ui/Modal'
import { cn } from '../../../lib/utils'
import {
  focusRing,
  secondaryButtonClassName,
} from '../../doctors/components/doctorStyles'
import { formatTime } from '../../doctors/utils/doctorProfileFormat'
import { doctorMessages } from '../doctorMessages'
import {
  useDeleteSchedule,
  useToggleScheduleStatus,
} from '../hooks/useDoctorSchedule'
import type { DoctorSchedule } from '../types'

function formatDayLabel(dayOfWeek: number): string {
  return (
    doctorMessages.schedule.dayLabels[dayOfWeek] ??
    doctorMessages.schedule.unknownDay
  )
}

interface ScheduleCardProps {
  entry: DoctorSchedule
  onNotify: (message: string) => void
}

export function ScheduleCard({ entry, onNotify }: ScheduleCardProps) {
  const toggleMutation = useToggleScheduleStatus()
  const deleteMutation = useDeleteSchedule()
  const [toggleError, setToggleError] = useState<string | null>(null)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const dayLabel = formatDayLabel(entry.dayOfWeek)
  const timeRange = `${formatTime(entry.startTime)} – ${formatTime(entry.endTime)}`
  const isToggling = toggleMutation.isPending
  const isDeleting = deleteMutation.isPending
  const isBusy = isToggling || isDeleting

  const toggleLabel = entry.isActive
    ? doctorMessages.schedule.deactivate
    : doctorMessages.schedule.activate
  const togglePendingLabel = entry.isActive
    ? doctorMessages.schedule.deactivating
    : doctorMessages.schedule.activating

  const handleToggle = () => {
    setToggleError(null)
    const nextIsActive = !entry.isActive

    toggleMutation.mutate(
      { id: entry.id, isActive: nextIsActive },
      {
        onSuccess: () => {
          onNotify(
            nextIsActive
              ? doctorMessages.schedule.activatedSuccess
              : doctorMessages.schedule.deactivatedSuccess,
          )
        },
        onError: (error) => {
          setToggleError(
            getApiErrorMessage(
              error,
              doctorMessages.schedule.toggleErrorFallback,
            ),
          )
        },
      },
    )
  }

  const openDeleteModal = () => {
    setDeleteError(null)
    setIsDeleteModalOpen(true)
  }

  const closeDeleteModal = () => {
    if (isDeleting) {
      return
    }

    setIsDeleteModalOpen(false)
    setDeleteError(null)
  }

  const handleDelete = () => {
    setDeleteError(null)

    deleteMutation.mutate(entry.id, {
      onSuccess: () => {
        setIsDeleteModalOpen(false)
        onNotify(doctorMessages.schedule.deleteSuccess)
      },
      onError: (error) => {
        setDeleteError(
          getApiErrorMessage(
            error,
            doctorMessages.schedule.deleteErrorFallback,
          ),
        )
      },
    })
  }

  return (
    <li
      className={cn(
        'rounded-xl border px-4 py-3.5 shadow-sm transition-colors motion-reduce:transition-none',
        entry.isActive
          ? 'border-emerald-200 bg-white'
          : 'border-slate-200 bg-slate-50',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className={cn(
            'flex min-w-0 items-center gap-3',
            !entry.isActive && 'opacity-75',
          )}
        >
          <span
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
              entry.isActive
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-slate-100 text-slate-500',
            )}
          >
            <CalendarClock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p
                className={cn(
                  'text-sm font-semibold',
                  entry.isActive ? 'text-slate-900' : 'text-slate-600',
                )}
              >
                {dayLabel}
              </p>
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                  entry.isActive
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-500',
                )}
              >
                {entry.isActive ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {entry.isActive
                  ? doctorMessages.schedule.active
                  : doctorMessages.schedule.inactive}
              </span>
            </div>
            <p
              className={cn(
                'mt-0.5 inline-flex flex-wrap items-center gap-1.5 text-sm',
                entry.isActive ? 'text-slate-600' : 'text-slate-500',
              )}
            >
              <Clock
                className="h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              {timeRange}
              <span className="text-slate-300" aria-hidden="true">
                •
              </span>
              <span className="text-xs font-medium text-slate-500">
                {doctorMessages.schedule.slotDuration(entry.slotDuration)}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggle}
            disabled={isBusy}
            aria-busy={isToggling}
            aria-label={doctorMessages.schedule.toggleAriaLabel(
              toggleLabel,
              dayLabel,
              timeRange,
            )}
            className={cn(
              focusRing,
              'inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60',
              entry.isActive
                ? 'border-slate-200 text-slate-700 hover:border-amber-200 hover:bg-amber-50 hover:text-amber-800'
                : 'border-emerald-200 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50',
            )}
          >
            {isToggling ? (
              <Loader2
                className="h-4 w-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Power className="h-4 w-4" aria-hidden="true" />
            )}
            {isToggling ? togglePendingLabel : toggleLabel}
          </button>

          <button
            type="button"
            onClick={openDeleteModal}
            disabled={isBusy}
            aria-label={doctorMessages.schedule.deleteAriaLabel(
              dayLabel,
              timeRange,
            )}
            className={cn(
              focusRing,
              'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60',
            )}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {doctorMessages.schedule.deleteAction}
          </button>
        </div>
      </div>

      {toggleError && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-700"
        >
          <AlertCircle
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          {toggleError}
        </p>
      )}

      <Modal
        open={isDeleteModalOpen}
        onClose={closeDeleteModal}
        titleId={`delete-schedule-title-${entry.id}`}
        title={doctorMessages.schedule.deleteModalTitle}
        description={doctorMessages.schedule.deleteModalDescription(
          dayLabel,
          timeRange,
        )}
        closeLabel={doctorMessages.schedule.closeModal}
        closeDisabled={isDeleting}
      >
        {deleteError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>{deleteError}</p>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeDeleteModal}
            disabled={isDeleting}
            className={secondaryButtonClassName}
          >
            {doctorMessages.schedule.cancel}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            aria-busy={isDeleting}
            className={cn(
              focusRing,
              'inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-70',
            )}
          >
            {isDeleting ? (
              <Loader2
                className="h-4 w-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            )}
            {isDeleting
              ? doctorMessages.schedule.deleting
              : doctorMessages.schedule.deleteConfirm}
          </button>
        </div>
      </Modal>
    </li>
  )
}
