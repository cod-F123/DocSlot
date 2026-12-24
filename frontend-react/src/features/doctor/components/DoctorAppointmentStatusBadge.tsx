import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Info,
  XCircle,
} from 'lucide-react'
import { cn } from '../../../lib/utils'
import type { AppointmentStatus } from '../../appointments/types'
import {
  getAppointmentStatusLabel,
  isConfirmedAppointmentStatus,
} from '../../appointments/utils/appointmentStatus'

function getBadgeClassName(status: string): string {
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

interface DoctorAppointmentStatusBadgeProps {
  status: AppointmentStatus | null
  className?: string
}

export function DoctorAppointmentStatusBadge({
  status,
  className,
}: DoctorAppointmentStatusBadgeProps) {
  const statusValue = status ?? ''

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        getBadgeClassName(statusValue),
        className,
      )}
    >
      <StatusIcon status={statusValue} className="h-3.5 w-3.5" />
      {getAppointmentStatusLabel(statusValue)}
    </span>
  )
}
