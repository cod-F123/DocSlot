import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, BadgeCheck } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { doctorsMessages } from '../doctorsMessages'
import type { Doctor } from '../types'
import { DoctorAvatar } from './DoctorAvatar'
import { focusRing } from './doctorStyles'

interface DoctorCardProps {
  doctor: Doctor
}

function formatFee(value: number): string {
  return new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const location = useLocation()
  const displayName = doctor.name || doctorsMessages.card.unknownName
  const specialtyName = doctor.specialty?.name ?? null
  const fee = doctor.consultationFee
  const hasFee = fee !== null && fee > 0

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-blue-200 hover:shadow-md motion-reduce:transition-none">
      <div className="flex items-start gap-4">
        <DoctorAvatar name={displayName} src={doctor.avatarUrl} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {displayName}
          </h3>
          {specialtyName && (
            <p className="mt-0.5 truncate text-sm text-slate-600">
              {specialtyName}
            </p>
          )}
          {doctor.isVerified && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {doctorsMessages.card.verified}
            </span>
          )}
        </div>
      </div>

      {doctor.bio && (
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
          {doctor.bio}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-4 pt-5">
        {hasFee && (
          <p className="flex items-baseline justify-between gap-2 text-sm">
            <span className="text-slate-500">
              {doctorsMessages.card.consultationFee}
            </span>
            <span className="font-semibold text-slate-900">
              {formatFee(fee)}
            </span>
          </p>
        )}

        <Link
          to={`/doctors/${doctor.id}`}
          state={{ from: `${location.pathname}${location.search}` }}
          className={cn(
            'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 motion-reduce:transition-none',
            focusRing,
          )}
        >
          {doctorsMessages.card.viewProfile}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
