import { cn } from '../../../lib/utils'
import { doctorsMessages } from '../doctorsMessages'
import {
  formatDayNumber,
  formatMonthShort,
  formatSlotDate,
  formatWeekdayShort,
} from '../utils/doctorProfileFormat'
import { focusRing } from './doctorStyles'

interface DateSelectorStripProps {
  dates: string[]
  selectedDate: string
  availableDates: ReadonlySet<string>
  todayKey: string
  onSelectDate: (date: string) => void
}

export function DateSelectorStrip({
  dates,
  selectedDate,
  availableDates,
  todayKey,
  onSelectDate,
}: DateSelectorStripProps) {
  return (
    <div
      role="group"
      aria-label={doctorsMessages.detail.schedule.dateGroupLabel}
      className="flex snap-x gap-2 overflow-x-auto p-1 pb-2 sm:grid sm:grid-cols-7 sm:overflow-visible"
    >
      {dates.map((date) => {
        const isSelected = date === selectedDate
        const isToday = date === todayKey
        const hasSlots = availableDates.has(date)
        const fullDate = formatSlotDate(date)
        const label = hasSlots
          ? doctorsMessages.detail.schedule.dateButtonWithSlots(fullDate)
          : doctorsMessages.detail.schedule.dateButtonNoSlots(fullDate)

        return (
          <button
            key={date}
            type="button"
            onClick={() => onSelectDate(date)}
            aria-label={label}
            aria-pressed={isSelected}
            aria-current={isToday ? 'date' : undefined}
            className={cn(
              'flex min-w-[4.25rem] snap-start flex-col items-center rounded-2xl border px-2 py-2.5 text-center transition-colors motion-reduce:transition-none',
              focusRing,
              isSelected
                ? 'border-blue-600 bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50',
            )}
          >
            <span
              className={cn(
                'text-[11px] font-semibold uppercase tracking-wide',
                isSelected ? 'text-blue-100' : 'text-slate-500',
              )}
            >
              {formatWeekdayShort(date)}
            </span>
            <span className="mt-0.5 text-lg font-bold leading-none">
              {formatDayNumber(date)}
            </span>
            <span
              className={cn(
                'mt-0.5 text-[11px] font-medium',
                isSelected ? 'text-blue-100' : 'text-slate-400',
              )}
            >
              {formatMonthShort(date)}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'mt-1.5 h-1.5 w-1.5 rounded-full',
                hasSlots
                  ? isSelected
                    ? 'bg-emerald-300'
                    : 'bg-emerald-500'
                  : isSelected
                    ? 'bg-blue-400'
                    : 'bg-slate-200',
              )}
            />
          </button>
        )
      })}
    </div>
  )
}
