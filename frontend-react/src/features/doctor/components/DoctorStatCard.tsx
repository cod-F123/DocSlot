import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../../lib/utils'

type StatTone = 'blue' | 'emerald' | 'amber' | 'slate'

const toneClassNames: Record<StatTone, string> = {
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-600',
}

interface DoctorStatCardProps {
  label: string
  icon: LucideIcon
  tone?: StatTone
  value?: string | number
  badge?: ReactNode
  hint?: string
}

export function DoctorStatCard({
  label,
  icon: Icon,
  tone = 'blue',
  value,
  badge,
  hint,
}: DoctorStatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg',
            toneClassNames[tone],
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        {label}
      </dt>
      <dd className="mt-3">
        {badge ?? (
          <span className="text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </span>
        )}
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </dd>
    </div>
  )
}
