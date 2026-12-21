import { Clock } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { doctorsMessages } from '../doctorsMessages'
import type { TimeSlot } from '../types'
import {
  formatSlotDate,
  formatTime,
  isSlotAvailable,
  parseTimeToDate,
} from '../utils/doctorProfileFormat'
import { focusRing } from './doctorStyles'

interface TimeSlotGridProps {
  date: string
  slots: TimeSlot[]
  selectedSlotId: number | null
  onSelectSlot: (slot: TimeSlot) => void
}

type SlotPeriod = 'morning' | 'afternoon' | 'evening'

interface SlotGroup {
  id: SlotPeriod
  label: string
  slots: TimeSlot[]
}

function getSlotPeriod(startTime: string): SlotPeriod {
  const hour = parseTimeToDate(startTime).getHours()

  if (hour < 12) {
    return 'morning'
  }
  if (hour < 17) {
    return 'afternoon'
  }
  return 'evening'
}

export function TimeSlotGrid({
  date,
  slots,
  selectedSlotId,
  onSelectSlot,
}: TimeSlotGridProps) {
  const now = new Date()
  const hasAvailableSlots = slots.some((slot) => isSlotAvailable(slot, now))

  if (slots.length === 0 || !hasAvailableSlots) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center"
      >
        <p className="text-sm font-medium text-slate-700">
          {doctorsMessages.detail.schedule.emptyTitle}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {doctorsMessages.detail.schedule.emptyDescription}
        </p>
      </div>
    )
  }

  const groups: SlotGroup[] = [
    {
      id: 'morning',
      label: doctorsMessages.detail.schedule.morning,
      slots: [],
    },
    {
      id: 'afternoon',
      label: doctorsMessages.detail.schedule.afternoon,
      slots: [],
    },
    {
      id: 'evening',
      label: doctorsMessages.detail.schedule.evening,
      slots: [],
    },
  ]
  const groupMap = new Map(groups.map((group) => [group.id, group]))

  for (const slot of slots) {
    groupMap.get(getSlotPeriod(slot.startTime))?.slots.push(slot)
  }

  for (const group of groups) {
    group.slots.sort((a, b) => a.startTime.localeCompare(b.startTime))
  }

  const fullDate = formatSlotDate(date)

  return (
    <div className="space-y-5">
      {groups
        .filter((group) => group.slots.length > 0)
        .map((group) => (
          <div key={group.id}>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {group.label}
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {group.slots.map((slot) => {
                const available = isSlotAvailable(slot, now)
                const isSelected = available && slot.id === selectedSlotId
                const timeLabel = formatTime(slot.startTime)
                const accessibleLabel = available
                  ? doctorsMessages.detail.schedule.slotButton(
                      fullDate,
                      timeLabel,
                    )
                  : doctorsMessages.detail.schedule.slotUnavailable(
                      fullDate,
                      timeLabel,
                    )

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!available}
                    onClick={() => onSelectSlot(slot)}
                    aria-label={accessibleLabel}
                    aria-pressed={isSelected}
                    className={cn(
                      'inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors motion-reduce:transition-none',
                      focusRing,
                      !available &&
                        'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400',
                      available &&
                        !isSelected &&
                        'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100',
                      isSelected &&
                        'border-blue-600 bg-blue-600 text-white shadow-sm hover:bg-blue-700',
                    )}
                  >
                    {!available && (
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {timeLabel}
                  </button>
                )
              })}
            </div>
          </div>
        ))}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          {doctorsMessages.detail.schedule.legendAvailable}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full bg-blue-600"
            aria-hidden="true"
          />
          {doctorsMessages.detail.schedule.legendSelected}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full bg-slate-300"
            aria-hidden="true"
          />
          {doctorsMessages.detail.schedule.legendUnavailable}
        </span>
      </div>
    </div>
  )
}
