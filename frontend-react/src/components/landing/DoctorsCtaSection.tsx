import { Link } from 'react-router-dom'
import { Check, CheckCircle2, Clock, LayoutDashboard } from 'lucide-react'
import { doctorsCta, focusRing } from './landingContent'
import { cn } from '../../lib/utils'

const statusBadgeStyles = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  amber: 'border-amber-200 bg-amber-50 text-amber-700',
  slate: 'border-slate-200 bg-slate-100 text-slate-600',
} as const

const statusIcons = {
  emerald: CheckCircle2,
  amber: Clock,
  slate: Clock,
} as const

export function DoctorsCtaSection() {
  const { dashboard } = doctorsCta

  return (
    <section
      id="for-doctors"
      className="relative scroll-mt-20 overflow-hidden bg-blue-50 py-16 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-cyan-100/50 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            {doctorsCta.eyebrow}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {doctorsCta.title}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            {doctorsCta.description}
          </p>

          <ul className="mt-6 space-y-3">
            {doctorsCta.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2.5 text-sm text-slate-700"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                {highlight}
              </li>
            ))}
          </ul>

          <Link
            to={doctorsCta.cta.to}
            className={cn(
              'mt-8 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700',
              focusRing,
            )}
          >
            {doctorsCta.cta.label}
          </Link>
        </div>

        <div
          role="img"
          aria-label="Preview of the DocSlot doctor dashboard showing today's appointments and available schedule"
          className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-900/5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {dashboard.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {dashboard.subtitle}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              {dashboard.badge}
            </span>
          </div>

          <ul className="mt-5 space-y-3">
            {dashboard.appointments.map((appointment) => {
              const StatusIcon = statusIcons[appointment.tone]

              return (
                <li
                  key={`${appointment.time}-${appointment.patient}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">
                      {appointment.patient}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {appointment.time}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium',
                      statusBadgeStyles[appointment.tone],
                    )}
                  >
                    <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {appointment.status}
                  </span>
                </li>
              )
            })}
          </ul>

          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900">
                {dashboard.scheduleTitle}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {dashboard.scheduleBadge}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {dashboard.availableSlots.map((slot) => (
                <span
                  key={slot}
                  className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700"
                >
                  {slot}
                </span>
              ))}
            </div>

            <div className="mt-4">
              <span className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
                {dashboard.scheduleAction}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
