import type { ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { DocSlotLogo } from '../../../components/landing/DocSlotLogo'
import { authMessages } from '../authMessages'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-blue-900 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-800/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl"
        />

        <div className="relative">
          <DocSlotLogo variant="light" />
        </div>

        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold tracking-tight text-white xl:text-4xl">
            {authMessages.brandPanel.heading}
          </h2>
          <p className="mt-4 text-base leading-7 text-blue-100">
            {authMessages.brandPanel.description}
          </p>
          <ul className="mt-8 space-y-3">
            {authMessages.brandPanel.highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-center gap-3 text-sm text-blue-50"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-blue-200">
          {authMessages.brandPanel.footnote}
        </p>
      </aside>

      <main className="flex min-h-screen flex-col px-4 py-6 sm:px-6 lg:px-10">
        <div className="lg:hidden">
          <DocSlotLogo />
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  )
}
