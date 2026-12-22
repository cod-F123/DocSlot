import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  primaryButtonClassName,
  secondaryButtonClassName,
} from '../../doctors/components/doctorStyles'

interface DashboardEmptyStateAction {
  label: string
  to?: string
  onClick?: () => void
}

interface DashboardEmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: DashboardEmptyStateAction
}

export function DashboardEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: DashboardEmptyStateProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {description}
      </p>
      {action &&
        (action.to ? (
          <Link to={action.to} className={`mt-6 ${primaryButtonClassName}`}>
            {action.label}
          </Link>
        ) : (
          <button
            type="button"
            onClick={action.onClick}
            className={`mt-6 ${secondaryButtonClassName}`}
          >
            {action.label}
          </button>
        ))}
    </div>
  )
}
