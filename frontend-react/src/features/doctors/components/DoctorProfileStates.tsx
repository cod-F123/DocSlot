import { AlertTriangle, UserX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { doctorsMessages } from '../doctorsMessages'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from './doctorStyles'

interface DoctorProfileErrorStateProps {
  message: string
  onRetry: () => void
}

export function DoctorProfileErrorState({
  message,
  onRetry,
}: DoctorProfileErrorStateProps) {
  return (
    <div
      role="alert"
      className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
        {doctorsMessages.detail.error.title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className={`mt-6 ${primaryButtonClassName}`}
      >
        {doctorsMessages.detail.error.retry}
      </button>
    </div>
  )
}

interface DoctorProfileNotFoundStateProps {
  backTo: string
}

export function DoctorProfileNotFoundState({
  backTo,
}: DoctorProfileNotFoundStateProps) {
  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <UserX className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
        {doctorsMessages.detail.notFound.title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {doctorsMessages.detail.notFound.description}
      </p>
      <Link to={backTo} className={`mt-6 ${secondaryButtonClassName}`}>
        {doctorsMessages.detail.notFound.action}
      </Link>
    </div>
  )
}
