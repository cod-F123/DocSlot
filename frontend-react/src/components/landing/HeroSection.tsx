import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { AppointmentPreview } from './AppointmentPreview'
import { focusRing, heroContent } from './landingContent'
import { cn } from '../../lib/utils'

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-cyan-100/50 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
            {heroContent.eyebrow}
          </p>

          <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            {heroContent.title}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            {heroContent.description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to={heroContent.primaryCta.to}
              className={cn(
                'inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700',
                focusRing,
              )}
            >
              {heroContent.primaryCta.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to={heroContent.secondaryCta.to}
              className={cn(
                'inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50',
                focusRing,
              )}
            >
              {heroContent.secondaryCta.label}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
            {heroContent.indicators.map((indicator) => (
              <li
                key={indicator.label}
                className="inline-flex items-center gap-2"
              >
                <indicator.icon
                  className="h-4 w-4 text-emerald-600"
                  aria-hidden="true"
                />
                {indicator.label}
              </li>
            ))}
          </ul>
        </div>

        <AppointmentPreview />
      </div>
    </section>
  )
}
