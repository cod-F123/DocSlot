import { CalendarCheck } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { doctorsMessages } from '../doctorsMessages'
import type { TimeSlot } from '../types'
import {
  formatConsultationFee,
  formatSlotDate,
  formatTime,
  getSlotDurationMinutes,
} from '../utils/doctorProfileFormat'
import { primaryButtonClassName } from './doctorStyles'

interface BookingSummaryCardProps {
  selectedSlot: TimeSlot | null
  consultationFee: number | null
  isAuthenticated: boolean
  isAuthLoading: boolean
  onBook: () => void
}

export function BookingSummaryCard({
  selectedSlot,
  consultationFee,
  isAuthenticated,
  isAuthLoading,
  onBook,
}: BookingSummaryCardProps) {
  const feeLabel = formatConsultationFee(consultationFee)
  const duration = selectedSlot
    ? getSlotDurationMinutes(selectedSlot)
    : null
  const isDisabled = selectedSlot === null || isAuthLoading

  return (
    <div className="mt-5 border-t border-slate-100 pt-5">
      {selectedSlot ? (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4">
          <h3 className="text-sm font-semibold text-slate-900">
            {doctorsMessages.detail.booking.summaryHeading}
          </h3>

          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-600">
                {doctorsMessages.detail.booking.dateLabel}
              </dt>
              <dd className="text-right font-medium text-slate-900">
                {formatSlotDate(selectedSlot.date)}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-600">
                {doctorsMessages.detail.booking.timeLabel}
              </dt>
              <dd className="text-right font-medium text-slate-900">
                {formatTime(selectedSlot.startTime)}
              </dd>
            </div>

            {duration !== null && (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-600">
                  {doctorsMessages.detail.booking.durationLabel}
                </dt>
                <dd className="text-right font-medium text-slate-900">
                  {doctorsMessages.detail.consultationDuration(duration)}
                </dd>
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-600">
                {doctorsMessages.detail.booking.feeLabel}
              </dt>
              <dd className="text-right font-semibold text-slate-900">
                {feeLabel ?? doctorsMessages.detail.feeNotSpecified}
              </dd>
            </div>
          </dl>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          {doctorsMessages.detail.booking.selectPrompt}
        </div>
      )}

      <button
        type="button"
        onClick={onBook}
        disabled={isDisabled}
        className={cn(primaryButtonClassName, 'mt-4 w-full')}
      >
        {isAuthLoading ? (
          doctorsMessages.detail.booking.checkingSession
        ) : (
          <>
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            {doctorsMessages.detail.booking.bookButton}
          </>
        )}
      </button>

      {!isAuthLoading && !isAuthenticated && selectedSlot && (
        <p className="mt-2 text-center text-xs text-slate-500">
          {doctorsMessages.detail.booking.loginNote}
        </p>
      )}
    </div>
  )
}
