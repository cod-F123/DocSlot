import { CalendarDays, Clock, Stethoscope } from 'lucide-react'
import { DoctorAvatar } from '../../doctors/components/DoctorAvatar'
import { doctorsMessages } from '../../doctors/doctorsMessages'
import type { DoctorDetail, TimeSlot } from '../../doctors/types'
import {
  formatConsultationFee,
  formatDoctorDisplayName,
  formatSlotDateWithYear,
  formatTime,
} from '../../doctors/utils/doctorProfileFormat'
import { appointmentsMessages } from '../appointmentsMessages'

interface AppointmentSummaryProps {
  doctor: DoctorDetail | null
  slot: TimeSlot
  heading?: string
}

export function AppointmentSummary({
  doctor,
  slot,
  heading,
}: AppointmentSummaryProps) {
  const doctorName = doctor
    ? formatDoctorDisplayName(doctor.name)
    : doctorsMessages.detail.unknownDoctorName
  const specialtyName = doctor?.specialty?.name ?? null
  const feeLabel = doctor
    ? formatConsultationFee(doctor.consultationFee)
    : null
  const timeRange = `${formatTime(slot.startTime)} – ${formatTime(slot.endTime)}`

  return (
    <section
      aria-labelledby="appointment-summary-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7"
    >
      <h2
        id="appointment-summary-heading"
        className="text-lg font-semibold tracking-tight text-slate-900"
      >
        {heading ?? appointmentsMessages.confirmation.summaryHeading}
      </h2>

      <div className="mt-5 flex items-center gap-4">
        <DoctorAvatar
          name={doctor?.name || doctorName}
          src={doctor?.avatarUrl ?? null}
          className="h-14 w-14 text-base"
        />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-slate-900">
            {doctorName}
          </p>
          {specialtyName && (
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-slate-600">
              <Stethoscope
                className="h-3.5 w-3.5 text-blue-600"
                aria-hidden="true"
              />
              {specialtyName}
            </p>
          )}
        </div>
      </div>

      <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <CalendarDays
              className="h-4 w-4 text-blue-600"
              aria-hidden="true"
            />
            {appointmentsMessages.confirmation.dateLabel}
          </dt>
          <dd className="mt-1.5 text-sm font-medium text-slate-900">
            {formatSlotDateWithYear(slot.date)}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Clock className="h-4 w-4 text-blue-600" aria-hidden="true" />
            {appointmentsMessages.confirmation.timeLabel}
          </dt>
          <dd className="mt-1.5 text-sm font-medium text-slate-900">
            {timeRange}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {appointmentsMessages.confirmation.feeLabel}
          </dt>
          <dd className="mt-1.5 text-lg font-bold text-slate-900">
            {feeLabel ?? appointmentsMessages.common.notSpecified}
          </dd>
        </div>
      </dl>
    </section>
  )
}
