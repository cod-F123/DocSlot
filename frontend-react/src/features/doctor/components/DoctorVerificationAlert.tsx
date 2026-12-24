import { ShieldAlert } from 'lucide-react'
import { doctorMessages } from '../doctorMessages'

export function DoctorVerificationAlert() {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-amber-900 shadow-sm sm:px-5"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <ShieldAlert className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-sm font-semibold">
          {doctorMessages.verification.pendingTitle}
        </p>
        <p className="mt-1 text-sm leading-6">
          {doctorMessages.verification.pendingDescription}
        </p>
      </div>
    </div>
  )
}
