import { useEffect, useRef } from 'react'
import { getApiErrorMessage } from '../../../api/errors'
import { doctorsMessages } from '../doctorsMessages'
import { DoctorCard } from '../components/DoctorCard'
import { DoctorCardSkeleton } from '../components/DoctorCardSkeleton'
import { DoctorFilters } from '../components/DoctorFilters'
import { DoctorsPagination } from '../components/DoctorsPagination'
import { DoctorsEmptyState, DoctorsErrorState } from '../components/DoctorsStates'
import { useDoctorFilters } from '../hooks/useDoctorFilters'
import { useDoctorsQuery, useSpecialtiesQuery } from '../hooks/useDoctors'

const SKELETON_COUNT = 6

export function DoctorsPage() {
  const {
    filters,
    searchInput,
    setSearchInput,
    setSpecialtySlug,
    setPage,
    clearFilters,
    removeSearch,
    removeSpecialty,
    hasActiveFilters,
  } = useDoctorFilters()

  const specialtiesQuery = useSpecialtiesQuery()
  const doctorsQuery = useDoctorsQuery({
    search: filters.search || undefined,
    specialtySlug: filters.specialtySlug || undefined,
    page: filters.page,
  })

  const data = doctorsQuery.data
  const doctors = data?.items ?? []
  const isInitialLoading = doctorsQuery.isPending

  // DRF page-number pagination exposes `count`, `next` and `previous` but not
  // the page size. When a `next` page exists the current page is full, so its
  // length equals the page size; when `next` is null we have reached the end.
  const totalPages = (() => {
    if (!data || data.count === 0) {
      return 0
    }
    if (data.next && data.items.length > 0) {
      return Math.ceil(data.count / data.items.length)
    }
    return Math.max(filters.page, 1)
  })()

  // Move focus to the results region when the page changes so that keyboard
  // and screen-reader users land back on the results.
  const resultsRef = useRef<HTMLDivElement>(null)
  const previousPageRef = useRef(filters.page)
  useEffect(() => {
    if (previousPageRef.current === filters.page) {
      return
    }
    previousPageRef.current = filters.page

    const node = resultsRef.current
    if (!node) {
      return
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    node.focus({ preventScroll: true })
    node.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [filters.page])

  const statusMessage = (() => {
    if (isInitialLoading) {
      return doctorsMessages.results.loading
    }
    if (doctorsQuery.isError) {
      return doctorsMessages.results.error
    }
    if (data && data.count > 0) {
      return doctorsMessages.results.count(data.count)
    }
    return ''
  })()

  const errorMessage = doctorsQuery.isError
    ? getApiErrorMessage(doctorsQuery.error, doctorsMessages.error.fallback)
    : null

  return (
    <div className="w-full">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
          {doctorsMessages.page.eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {doctorsMessages.page.heading}
        </h1>
        <p className="mt-3 text-base leading-7 text-slate-600">
          {doctorsMessages.page.description}
        </p>
      </header>

      <DoctorFilters
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onRemoveSearch={removeSearch}
        specialtySlug={filters.specialtySlug}
        onSpecialtyChange={setSpecialtySlug}
        onRemoveSpecialty={removeSpecialty}
        specialties={specialtiesQuery.data ?? []}
        specialtiesLoading={specialtiesQuery.isPending}
        specialtiesError={specialtiesQuery.isError}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={clearFilters}
      />

      <section
        aria-labelledby="doctors-results-heading"
        className="mt-8"
        aria-busy={doctorsQuery.isFetching}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="doctors-results-heading"
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            {doctorsMessages.results.heading}
          </h2>
          <p role="status" aria-live="polite" className="text-sm text-slate-600">
            {statusMessage}
          </p>
        </div>

        <div
          ref={resultsRef}
          tabIndex={-1}
          className="mt-4 scroll-mt-24 focus:outline-none"
        >
          {isInitialLoading ? (
            <ul
              aria-hidden="true"
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
                <li key={index}>
                  <DoctorCardSkeleton />
                </li>
              ))}
            </ul>
          ) : errorMessage ? (
            <DoctorsErrorState
              message={errorMessage}
              onRetry={() => {
                void doctorsQuery.refetch()
              }}
            />
          ) : doctors.length === 0 ? (
            <DoctorsEmptyState
              onClearFilters={clearFilters}
              canClearFilters={hasActiveFilters}
            />
          ) : (
            <>
              <ul role="list" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {doctors.map((doctor) => (
                  <li key={doctor.id} className="h-full">
                    <DoctorCard doctor={doctor} />
                  </li>
                ))}
              </ul>

              <DoctorsPagination
                page={filters.page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </section>
    </div>
  )
}
