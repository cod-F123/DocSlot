import { Link } from 'react-router-dom'
import { DocSlotLogo } from './DocSlotLogo'
import { focusRing, footerContent } from './landingContent'
import { scrollToHash } from './scrollToHash'
import { cn } from '../../lib/utils'

export function LandingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <DocSlotLogo />
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              {footerContent.description}
            </p>
          </div>

          {footerContent.columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold text-slate-900">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      onClick={() => scrollToHash(link.to)}
                      className={cn(
                        'rounded text-sm text-slate-600 transition-colors hover:text-blue-700',
                        focusRing,
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-slate-100 pt-6">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} {footerContent.copyright}
          </p>
        </div>
      </div>
    </footer>
  )
}
