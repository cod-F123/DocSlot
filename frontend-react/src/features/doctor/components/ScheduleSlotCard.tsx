import { Clock } from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { TimeSlot, TimeSlotStatus } from '../../doctors/types'
import {
  formatSlotDateWithYear,
  formatTime,
  getSlotDurationMinutes,
} from '../../doctors/utils/doctorProfileFormat'
import { doctorMessages } from '../doctorMessages'

const STATUS_STYLES: Record<TimeSlotStatus, string> = {
  AVAILABLE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  PENDING: 'border-amber-200 bg-amber-50 text-amber-800',
  BOOKED: 'border-blue-200 bg-blue-50 text-blue-700',
  CANCELLED: 'border-rose-200 bg-rose-50 text-rose-700',
}

const STATUS_LABELS: Record<TimeSlotStatus, string> = {
  AVAILABLE: doctorMessages.schedule.slotStatus.available,
  PENDING: doctorMessages.schedule.slotStatus.pending,
  BOOKED: doctorMessages.schedule.slotStatus.booked,
  CANCELLED: doctorMessages.schedule.slotStatus.cancelled,
}

interface ScheduleSlotCardProps {
  slot: TimeSlot
}

export function ScheduleSlotCard({ slot }: ScheduleSlotCardProps) {
  const duration = getSlotDurationMinutes(slot)

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            {formatSlotDateWithYear(slot.date)}
          </p>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-600">
            <Clock className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
          </p>
        </div>
        <span
          className={cn(
            'inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-semibold',
            STATUS_STYLES[slot.status],
          )}
        >
          {STATUS_LABELS[slot.status]}
        </span>
      </div>
      {duration !== null && (
        <p className="mt-3 text-xs font-medium text-slate-500">
          {doctorMessages.schedule.slotDuration(duration)}
        </p>
      )}
    </article>
  )
}
