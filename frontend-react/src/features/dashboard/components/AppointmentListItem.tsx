import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Clock3,
  Info,
  Stethoscope,
  XCircle,
} from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { PatientAppointment } from '../../appointments/types'
import {
  getAppointmentStatusLabel,
  isConfirmedAppointmentStatus,
} from '../../appointments/utils/appointmentStatus'
import { DoctorAvatar } from '../../doctors/components/DoctorAvatar'
import { focusRing } from '../../doctors/components/doctorStyles'
import {
  formatConsultationFee,
  formatDoctorDisplayName,
  formatSlotDateWithYear,
  formatTime,
} from '../../doctors/utils/doctorProfileFormat'
import { dashboardMessages } from '../dashboardMessages'

function getStatusBadgeClassName(status: string): string {
  if (isConfirmedAppointmentStatus(status)) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }

  if (status === 'PENDING') {
    return 'border-amber-200 bg-amber-50 text-amber-800'
  }

  if (status.startsWith('CANCELLED')) {
    return 'border-rose-200 bg-rose-50 text-rose-700'
  }

  return 'border-slate-200 bg-slate-50 text-slate-600'
}

function StatusIcon({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  if (isConfirmedAppointmentStatus(status)) {
    return <CheckCircle2 className={className} aria-hidden="true" />
  }

  if (status === 'PENDING') {
    return <Clock3 className={className} aria-hidden="true" />
  }

  if (status.startsWith('CANCELLED')) {
    return <XCircle className={className} aria-hidden="true" />
  }

  if (status === 'NO_SHOW') {
    return <AlertCircle className={className} aria-hidden="true" />
  }

  return <Info className={className} aria-hidden="true" />
}

interface AppointmentListItemProps {
  appointment: PatientAppointment
}

export function AppointmentListItem({
  appointment,
}: AppointmentListItemProps) {
  const { timeSlot, doctor, status } = appointment
  const statusValue = status ?? ''
  const statusLabel = getAppointmentStatusLabel(statusValue)
  const doctorName = doctor
    ? formatDoctorDisplayName(doctor.name)
    : dashboardMessages.appointment.unknownDoctor
  const specialtyName = doctor?.specialty?.name ?? null
  const feeLabel = doctor
    ? formatConsultationFee(doctor.consultationFee)
    : null
  const dateLabel = formatSlotDateWithYear(timeSlot.date)
  const timeLabel = `${formatTime(timeSlot.startTime)} – ${formatTime(timeSlot.endTime)}`
  const detailsPath = `/appointments/success?tracking_code=${encodeURIComponent(appointment.trackingCode)}`

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <DoctorAvatar name={doctorName} src={doctor?.avatarUrl ?? null} />
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-900">
              {doctorName}
            </h3>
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

        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
            getStatusBadgeClassName(statusValue),
          )}
        >
          <StatusIcon status={statusValue} className="h-3.5 w-3.5" />
          {statusLabel}
        </span>
      </div>

      <dl className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
        <div className="flex items-start gap-2.5">
          <CalendarDays
            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
            aria-hidden="true"
          />
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {dashboardMessages.appointment.dateLabel}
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
              {dashboardMessages.appointment.timeLabel}
            </dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {timeLabel}
            </dd>
          </div>
        </div>

        {feeLabel && (
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {dashboardMessages.appointment.feeLabel}
            </dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-900">
              {feeLabel}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-5 flex justify-end">
        <Link
          to={detailsPath}
          aria-label={dashboardMessages.appointment.viewDetailsLabel(
            doctorName,
            dateLabel,
          )}
          className={cn(
            'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 motion-reduce:transition-none',
            focusRing,
          )}
        >
          {dashboardMessages.appointment.viewDetails}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
