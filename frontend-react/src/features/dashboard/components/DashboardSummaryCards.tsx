import { CalendarCheck, CalendarDays, History } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { dashboardMessages } from '../dashboardMessages'

interface DashboardSummaryCardsProps {
  total: number
  upcoming: number | null
  past: number | null
}

const toneClassNames: Record<string, string> = {
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  slate: 'bg-slate-100 text-slate-600',
}

export function DashboardSummaryCards({
  total,
  upcoming,
  past,
}: DashboardSummaryCardsProps) {
  const cards = [
    {
      label: dashboardMessages.summary.total,
      value: total,
      icon: CalendarDays,
      tone: 'blue',
    },
    ...(upcoming !== null
      ? [
          {
            label: dashboardMessages.summary.upcoming,
            value: upcoming,
            icon: CalendarCheck,
            tone: 'emerald',
          },
        ]
      : []),
    ...(past !== null
      ? [
          {
            label: dashboardMessages.summary.past,
            value: past,
            icon: History,
            tone: 'slate',
          },
        ]
      : []),
  ]

  const isIncomplete = upcoming === null || past === null

  return (
    <section aria-labelledby="account-summary-heading">
      <h2 id="account-summary-heading" className="sr-only">
        {dashboardMessages.summary.heading}
      </h2>
      <dl className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg',
                    toneClassNames[card.tone],
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                {card.label}
              </dt>
              <dd className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                {card.value}
              </dd>
            </div>
          )
        })}
      </dl>
      {isIncomplete && (
        <p className="mt-3 text-sm text-slate-600">
          {dashboardMessages.summary.incompleteNote}
        </p>
      )}
    </section>
  )
}
