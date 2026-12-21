import { trustItems } from './landingContent'
import { cn } from '../../lib/utils'

export function TrustSection() {
  return (
    <section
      id="about"
      aria-label="Why choose DocSlot"
      className="scroll-mt-20 bg-slate-50 py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustItems.map((item) => (
            <li
              key={item.title}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm"
            >
              <span
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  item.iconClassName,
                )}
              >
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-sm font-medium text-slate-800">
                {item.title}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
