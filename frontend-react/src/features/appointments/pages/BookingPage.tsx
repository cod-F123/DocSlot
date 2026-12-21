import { Link, useSearchParams } from 'react-router-dom'
import { CalendarCheck, ChevronLeft } from 'lucide-react'
import { messages } from '../../../lib/messages'
import { secondaryButtonClassName } from '../../doctors/components/doctorStyles'
import {
  formatSlotDate,
  formatTime,
  isValidDateKey,
  isValidTimeString,
} from '../../doctors/utils/doctorProfileFormat'

export function BookingPage() {
  const [searchParams] = useSearchParams()
  const slotId = searchParams.get('slot_id')
  const doctorId = searchParams.get('doctor_id')
  const date = searchParams.get('date')
  const startTime = searchParams.get('start_time')

  const hasValidSelection =
    slotId !== null &&
    date !== null &&
    startTime !== null &&
    isValidDateKey(date) &&
    isValidTimeString(startTime)

  if (!hasValidSelection) {
    return (
      <section className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {messages.pages.booking.emptyTitle}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {messages.pages.booking.emptyDescription}
        </p>
        <Link to="/doctors" className={`mt-6 ${secondaryButtonClassName}`}>
          {messages.pages.booking.backToDoctors}
        </Link>
      </section>
    )
  }

  const backToDoctor = doctorId ? `/doctors/${doctorId}` : '/doctors'

  return (
    <section className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CalendarCheck className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
        {messages.pages.booking.title}
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {messages.pages.booking.description}
      </p>

      <dl className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">{messages.pages.booking.dateLabel}</dt>
          <dd className="mt-0.5 font-medium text-slate-900">
            {formatSlotDate(date)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">{messages.pages.booking.timeLabel}</dt>
          <dd className="mt-0.5 font-medium text-slate-900">
            {formatTime(startTime)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">{messages.pages.booking.slotLabel}</dt>
          <dd className="mt-0.5 font-medium text-slate-900">#{slotId}</dd>
        </div>
        {doctorId && (
          <div>
            <dt className="text-slate-500">
              {messages.pages.booking.doctorLabel}
            </dt>
            <dd className="mt-0.5 font-medium text-slate-900">#{doctorId}</dd>
          </div>
        )}
      </dl>

      <p className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-800">
        {messages.pages.booking.placeholderNote}
      </p>

      <Link to={backToDoctor} className={`mt-6 ${secondaryButtonClassName}`}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        {messages.pages.booking.backToProfile}
      </Link>
    </section>
  )
}
