import { Clock, FileBadge, Stethoscope } from 'lucide-react'
import { doctorsMessages } from '../doctorsMessages'
import type { DoctorDetail } from '../types'
import { formatDoctorDisplayName } from '../utils/doctorProfileFormat'

interface DoctorBioSectionProps {
  doctor: DoctorDetail
  workingDays: string | null
  workingHours: string | null
  availabilityStatus: 'loading' | 'error' | 'ready'
}

export function DoctorBioSection({
  doctor,
  workingDays,
  workingHours,
  availabilityStatus,
}: DoctorBioSectionProps) {
  const displayName = formatDoctorDisplayName(doctor.name)
  const specialtyName =
    doctor.specialty?.name ?? doctorsMessages.detail.notSpecified
  const license =
    doctor.medicalLicenseNumber ?? doctorsMessages.detail.notSpecified

  const availabilityValue = (() => {
    if (availabilityStatus === 'loading') {
      return doctorsMessages.detail.availability.loading
    }
    if (availabilityStatus === 'error') {
      return doctorsMessages.detail.availability.error
    }
    if (!workingDays && !workingHours) {
      return doctorsMessages.detail.availability.none
    }
    return null
  })()

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
      <h2 className="text-xl font-semibold tracking-tight text-slate-900">
        {doctorsMessages.detail.aboutHeading(displayName)}
      </h2>

      {doctor.bio ? (
        <p className="mt-4 whitespace-pre-line text-base leading-7 text-slate-600">
          {doctor.bio}
        </p>
      ) : (
        <p className="mt-4 text-sm leading-6 text-slate-500">
          {doctorsMessages.detail.bioEmpty}
        </p>
      )}

      <div className="mt-7 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          {doctorsMessages.detail.credentialsHeading}
        </h3>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Stethoscope
                className="h-4 w-4 text-blue-600"
                aria-hidden="true"
              />
              {doctorsMessages.detail.specialtyLabel}
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-slate-900">
              {specialtyName}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <FileBadge
                className="h-4 w-4 text-blue-600"
                aria-hidden="true"
              />
              {doctorsMessages.detail.licenseLabel}
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-slate-900">
              {license}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Clock
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
              {doctorsMessages.detail.workingDaysLabel}
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-slate-900">
              {availabilityValue ?? workingDays}
            </dd>
            {availabilityStatus === 'ready' && workingHours && (
              <dd className="mt-1 text-sm text-slate-600">
                {doctorsMessages.detail.workingHours(workingHours)}
              </dd>
            )}
          </div>
        </dl>
      </div>
    </section>
  )
}
