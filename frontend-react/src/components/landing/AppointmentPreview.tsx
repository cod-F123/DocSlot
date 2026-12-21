import { useState } from 'react'
import { BadgeCheck, CheckCircle2, Star } from 'lucide-react'
import { appointmentPreview, focusRing } from './landingContent'
import { cn } from '../../lib/utils'

export function AppointmentPreview() {
  const [selectedDateId, setSelectedDateId] = useState(
    appointmentPreview.defaultDateId,
  )
  const [selectedTime, setSelectedTime] = useState(
    appointmentPreview.defaultTime,
  )

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        aria-hidden="true"
        className="absolute -inset-3 -z-10 rounded-3xl bg-blue-50/80"
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">
        <div className="flex items-start gap-4">
          <div
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-base font-semibold text-blue-700"
          >
            {appointmentPreview.doctor.initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-base font-semibold text-slate-900">
                {appointmentPreview.doctor.name}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {appointmentPreview.doctor.verifiedLabel}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-500">
              {appointmentPreview.doctor.specialty}
            </p>
            <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-600">
              <Star
                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              {appointmentPreview.doctor.ratingLabel}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Select date
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {appointmentPreview.dates.map((date) => {
              const isSelected = date.id === selectedDateId

              return (
                <button
                  key={date.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDateId(date.id)}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-center transition-colors',
                    isSelected
                      ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50',
                    focusRing,
                  )}
                >
                  <span className="block text-xs font-medium opacity-80">
                    {date.weekday}
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold">
                    {date.day}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Select time
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {appointmentPreview.slots.map((slot) => {
              const isSelected = slot.available && slot.time === selectedTime

              return (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!slot.available}
                  aria-pressed={slot.available ? isSelected : undefined}
                  onClick={() => {
                    if (slot.available) {
                      setSelectedTime(slot.time)
                    }
                  }}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors',
                    !slot.available &&
                      'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400',
                    slot.available &&
                      isSelected &&
                      'border-blue-600 bg-blue-600 text-white shadow-sm',
                    slot.available &&
                      !isSelected &&
                      'border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50',
                    slot.available && focusRing,
                  )}
                >
                  {slot.time}
                  {!slot.available && (
                    <span className="sr-only">
                      {' '}
                      ({appointmentPreview.unavailableLabel})
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span>{appointmentPreview.confirmation}</span>
          <span className="ml-auto text-xs font-normal text-emerald-700">
            {selectedTime}
          </span>
        </div>
      </div>
    </div>
  )
}
