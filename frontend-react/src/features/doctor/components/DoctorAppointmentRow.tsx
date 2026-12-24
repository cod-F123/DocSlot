import { CalendarDays, Clock, UserRound } from 'lucide-react'
import {
  formatDateTime,
  formatSlotDateWithYear,
  formatTime,
} from '../../doctors/utils/doctorProfileFormat'
import { doctorMessages } from '../doctorMessages'
import type { DoctorAppointment } from '../types'
import { getPatientDisplayName } from '../utils/patientDisplayName'
import { DoctorAppointmentStatusBadge } from './DoctorAppointmentStatusBadge'

interface DoctorAppointmentRowProps {
  appointment: DoctorAppointment
  compact?: boolean
}

export function DoctorAppointmentRow({
  appointment,
  compact = false,
}: DoctorAppointmentRowProps) {
  const {
    patient,
    timeSlot,
    status,
    patientNotes,
    cancellationReason,
    trackingCode,
    createdAt,
  } = appointment
  const patientName = getPatientDisplayName(patient)
  const dateLabel = formatSlotDateWithYear(timeSlot.date)
  const timeLabel = `${formatTime(timeSlot.startTime)} – ${formatTime(timeSlot.endTime)}`
  const bookedOn = formatDateTime(createdAt)

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-slate-500">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-900">
              {patientName}
            </h3>
            {!compact && (
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {doctorMessages.appointment.trackingLabel}: {trackingCode}
              </p>
            )}
          </div>
        </div>

        <DoctorAppointmentStatusBadge status={status} />
      </div>

      <dl className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          <CalendarDays
            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
            aria-hidden="true"
          />
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {doctorMessages.appointment.dateLabel}
            </dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {dateLabel}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Clock
            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
            aria-hidden="true"
          />
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {doctorMessages.appointment.timeLabel}
            </dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {timeLabel}
            </dd>
          </div>
        </div>
      </dl>

      {!compact && bookedOn && (
        <p className="mt-4 text-xs text-slate-500">
          {doctorMessages.appointment.bookedOnLabel}: {bookedOn}
        </p>
      )}

      {!compact && (patientNotes || cancellationReason) && (
        <div className="mt-4 space-y-3">
          {patientNotes && (
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {doctorMessages.appointment.notesLabel}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">
                {patientNotes}
              </p>
            </div>
          )}
          {cancellationReason && (
            <div className="rounded-xl border border-rose-100 bg-rose-50/70 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
                {doctorMessages.appointment.cancellationLabel}
              </p>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-rose-800">
                {cancellationReason}
              </p>
            </div>
          )}
        </div>
      )}
    </article>
  )
}
