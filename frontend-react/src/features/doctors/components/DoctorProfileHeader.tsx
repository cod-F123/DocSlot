import { CheckCircle2, Clock, Stethoscope } from 'lucide-react'
import { doctorsMessages } from '../doctorsMessages'
import type { DoctorDetail } from '../types'
import {
  formatConsultationFee,
  formatDoctorDisplayName,
} from '../utils/doctorProfileFormat'
import { DoctorAvatar } from './DoctorAvatar'

interface DoctorProfileHeaderProps {
  doctor: DoctorDetail
  consultationDurationMinutes: number | null
}

export function DoctorProfileHeader({
  doctor,
  consultationDurationMinutes,
}: DoctorProfileHeaderProps) {
  const displayName = formatDoctorDisplayName(doctor.name)
  const feeLabel = formatConsultationFee(doctor.consultationFee)
  const specialtyName = doctor.specialty?.name ?? null

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4 sm:gap-5">
          <DoctorAvatar
            name={doctor.name || displayName}
            src={doctor.avatarUrl}
            className="h-20 w-20 text-xl sm:h-24 sm:w-24 sm:text-2xl"
          />

          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {displayName}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {specialtyName && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                  {specialtyName}
                </span>
              )}

              {doctor.isVerified && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {doctorsMessages.detail.verified}
                </span>
              )}
            </div>

            {consultationDurationMinutes !== null && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-slate-600">
                <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {doctorsMessages.detail.consultationDuration(
                  consultationDurationMinutes,
                )}
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 sm:min-w-44">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            {doctorsMessages.detail.consultationFeeLabel}
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {feeLabel ?? doctorsMessages.detail.feeNotSpecified}
          </p>
        </div>
      </div>
    </section>
  )
}
