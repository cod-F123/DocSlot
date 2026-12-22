import { AlertTriangle } from 'lucide-react'
import { primaryButtonClassName } from '../../doctors/components/doctorStyles'

interface DashboardErrorStateProps {
  title: string
  message: string
  retryLabel: string
  onRetry: () => void
}

export function DashboardErrorState({
  title,
  message,
  retryLabel,
  onRetry,
}: DashboardErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`mt-6 ${primaryButtonClassName}`}
      >
        {retryLabel}
      </button>
    </div>
  )
}
