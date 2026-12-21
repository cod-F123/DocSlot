import { ChevronDown, Search, X } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { doctorsMessages } from '../doctorsMessages'
import type { Specialty } from '../types'
import {
  fieldLabelClassName,
  focusRing,
  inputClassName,
  secondaryButtonClassName,
  selectClassName,
} from './doctorStyles'

interface DoctorFiltersProps {
  searchInput: string
  onSearchChange: (value: string) => void
  onRemoveSearch: () => void
  specialtySlug: string
  onSpecialtyChange: (slug: string) => void
  onRemoveSpecialty: () => void
  specialties: Specialty[]
  specialtiesLoading: boolean
  specialtiesError: boolean
  hasActiveFilters: boolean
  onClearFilters: () => void
}

interface FilterChipProps {
  label: string
  removeLabel: string
  onRemove: () => void
}

function FilterChip({ label, removeLabel, onRemove }: FilterChipProps) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-1 text-sm text-slate-700">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        className={cn(
          'flex h-6 w-6 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 motion-reduce:transition-none',
          focusRing,
        )}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </span>
  )
}

export function DoctorFilters({
  searchInput,
  onSearchChange,
  onRemoveSearch,
  specialtySlug,
  onSpecialtyChange,
  onRemoveSpecialty,
  specialties,
  specialtiesLoading,
  specialtiesError,
  hasActiveFilters,
  onClearFilters,
}: DoctorFiltersProps) {
  const selectedSpecialty = specialties.find(
    (specialty) => specialty.slug === specialtySlug,
  )
  const specialtyChipLabel = selectedSpecialty?.name ?? specialtySlug
  const specialtiesUnavailable = specialtiesError && specialties.length === 0
  // Keep the select consistent when the URL references a specialty that is not
  // in the loaded list yet (still loading, failed, or no longer offered).
  const hasUnlistedSelection =
    specialtySlug !== '' && selectedSpecialty === undefined

  return (
    <section
      aria-label={doctorsMessages.filters.regionLabel}
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <div>
          <label htmlFor="doctor-search" className={fieldLabelClassName}>
            {doctorsMessages.filters.searchLabel}
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="doctor-search"
              type="search"
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={doctorsMessages.filters.searchPlaceholder}
              aria-describedby="doctor-search-hint"
              autoComplete="off"
              className={cn(
                inputClassName,
                'pl-9 [&::-webkit-search-cancel-button]:hidden',
                searchInput ? 'pr-10' : '',
              )}
            />
            {searchInput && (
              <button
                type="button"
                onClick={onRemoveSearch}
                aria-label={doctorsMessages.filters.clearSearch}
                className={cn(
                  'absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-slate-500 transition-colors hover:text-slate-700 motion-reduce:transition-none',
                  focusRing,
                )}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <p id="doctor-search-hint" className="mt-1.5 text-xs text-slate-500">
            {doctorsMessages.filters.searchHint}
          </p>
        </div>

        <div>
          <label htmlFor="doctor-specialty" className={fieldLabelClassName}>
            {doctorsMessages.filters.specialtyLabel}
          </label>
          <div className="relative mt-1.5">
            <select
              id="doctor-specialty"
              value={specialtySlug}
              onChange={(event) => onSpecialtyChange(event.target.value)}
              disabled={specialtiesLoading || specialtiesUnavailable}
              aria-busy={specialtiesLoading}
              aria-describedby={
                specialtiesUnavailable ? 'doctor-specialty-error' : undefined
              }
              className={cn(
                selectClassName,
                'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400',
              )}
            >
              <option value="">{doctorsMessages.filters.allSpecialties}</option>
              {hasUnlistedSelection && (
                <option value={specialtySlug}>{specialtySlug}</option>
              )}
              {specialties.map((specialty) => (
                <option key={specialty.id} value={specialty.slug}>
                  {specialty.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>
          {specialtiesUnavailable && (
            <p id="doctor-specialty-error" className="mt-1.5 text-xs text-amber-600">
              {doctorsMessages.filters.specialtiesUnavailable}
            </p>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {doctorsMessages.filters.activeLabel}
          </span>
          {specialtySlug && (
            <FilterChip
              label={specialtyChipLabel}
              removeLabel={doctorsMessages.filters.removeSpecialty(
                specialtyChipLabel,
              )}
              onRemove={onRemoveSpecialty}
            />
          )}
          {searchInput.trim() && (
            <FilterChip
              label={`“${searchInput.trim()}”`}
              removeLabel={doctorsMessages.filters.removeSearch(
                searchInput.trim(),
              )}
              onRemove={onRemoveSearch}
            />
          )}
          <button
            type="button"
            onClick={onClearFilters}
            className={cn(secondaryButtonClassName, 'ml-auto px-3 py-1.5')}
          >
            {doctorsMessages.filters.clearAll}
          </button>
        </div>
      )}
    </section>
  )
}
