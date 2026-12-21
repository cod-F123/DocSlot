import { AlertTriangle, SearchX } from 'lucide-react'
import { doctorsMessages } from '../doctorsMessages'
import { primaryButtonClassName, secondaryButtonClassName } from './doctorStyles'

interface DoctorsErrorStateProps {
  message: string
  onRetry: () => void
}

export function DoctorsErrorState({ message, onRetry }: DoctorsErrorStateProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">
        {doctorsMessages.error.title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {message}
      </p>
      <button type="button" onClick={onRetry} className={`mt-6 ${primaryButtonClassName}`}>
        {doctorsMessages.error.retry}
      </button>
    </div>
  )
}

interface DoctorsEmptyStateProps {
  onClearFilters: () => void
  canClearFilters: boolean
}

export function DoctorsEmptyState({
  onClearFilters,
  canClearFilters,
}: DoctorsEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">
        {doctorsMessages.empty.title}
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {doctorsMessages.empty.description}
      </p>
      {canClearFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className={`mt-6 ${secondaryButtonClassName}`}
        >
          {doctorsMessages.empty.clearFilters}
        </button>
      )}
    </div>
  )
}
