import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { doctorsMessages } from '../doctorsMessages'
import { focusRing } from './doctorStyles'

interface DoctorsPaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

const PAGE_WINDOW = 5

function getPageItems(current: number, total: number): number[] {
  let start = Math.max(1, current - Math.floor(PAGE_WINDOW / 2))
  const end = Math.min(total, start + PAGE_WINDOW - 1)
  start = Math.max(1, end - PAGE_WINDOW + 1)

  const items: number[] = []
  for (let page = start; page <= end; page += 1) {
    items.push(page)
  }
  return items
}

const navButtonClassName = `${focusRing} inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-sm font-medium text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600`

export function DoctorsPagination({
  page,
  totalPages,
  onPageChange,
}: DoctorsPaginationProps) {
  if (totalPages <= 1) {
    return null
  }

  const pageItems = getPageItems(page, totalPages)

  return (
    <nav
      aria-label={doctorsMessages.pagination.label}
      className="mt-8 flex items-center justify-center gap-1"
    >
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label={doctorsMessages.pagination.previous}
        className={navButtonClassName}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {pageItems.map((item) => {
        const isCurrent = item === page
        return (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-label={doctorsMessages.pagination.goTo(item)}
            aria-current={isCurrent ? 'page' : undefined}
            className={cn(
              navButtonClassName,
              isCurrent &&
                'border-blue-600 bg-blue-600 text-white hover:border-blue-600 hover:bg-blue-600 hover:text-white',
            )}
          >
            {item}
          </button>
        )
      })}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label={doctorsMessages.pagination.next}
        className={navButtonClassName}
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  )
}
