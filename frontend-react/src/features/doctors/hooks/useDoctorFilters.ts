import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

const SEARCH_DEBOUNCE_MS = 350

const SEARCH_PARAM = 'q'
const SPECIALTY_PARAM = 'specialty'
const PAGE_PARAM = 'page'

export interface DoctorFilters {
  /** Debounced free-text term (from the URL). */
  search: string
  /** Selected specialty slug, or '' for "all". */
  specialtySlug: string
  /** 1-based page number. */
  page: number
}

export interface UseDoctorFiltersResult {
  filters: DoctorFilters
  /** Immediate input value, kept in sync with the URL. */
  searchInput: string
  setSearchInput: (value: string) => void
  setSpecialtySlug: (slug: string) => void
  setPage: (page: number) => void
  clearFilters: () => void
  removeSearch: () => void
  removeSpecialty: () => void
  hasActiveFilters: boolean
}

function parsePage(value: string | null): number {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
}

/**
 * Keeps the doctor directory filters in sync with the URL query string so that
 * browser back/forward navigation restores the previous view.
 */
export function useDoctorFilters(): UseDoctorFiltersResult {
  const [searchParams, setSearchParams] = useSearchParams()

  const search = searchParams.get(SEARCH_PARAM)?.trim() ?? ''
  const specialtySlug = searchParams.get(SPECIALTY_PARAM) ?? ''
  const page = parsePage(searchParams.get(PAGE_PARAM))

  const [searchInput, setSearchInput] = useState(search)
  const [syncedSearch, setSyncedSearch] = useState(search)

  // Reflect external URL changes (back/forward, links) in the input without an
  // effect: when the URL term diverges from the last synced value, reset the
  // input during render (React's "adjusting state on prop change" pattern).
  if (search !== syncedSearch) {
    setSyncedSearch(search)
    setSearchInput(search)
  }

  // Debounce free-text search before pushing it to the URL.
  useEffect(() => {
    const nextSearch = searchInput.trim()
    if (nextSearch === search) {
      return
    }

    const timer = window.setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (nextSearch) {
            next.set(SEARCH_PARAM, nextSearch)
          } else {
            next.delete(SEARCH_PARAM)
          }
          next.delete(PAGE_PARAM)
          return next
        },
        { replace: true },
      )
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [searchInput, search, setSearchParams])

  const setSpecialtySlug = useCallback(
    (slug: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (slug) {
          next.set(SPECIALTY_PARAM, slug)
        } else {
          next.delete(SPECIALTY_PARAM)
        }
        next.delete(PAGE_PARAM)
        return next
      })
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (nextPage > 1) {
          next.set(PAGE_PARAM, String(nextPage))
        } else {
          next.delete(PAGE_PARAM)
        }
        return next
      })
    },
    [setSearchParams],
  )

  const removeSearch = useCallback(() => {
    setSearchInput('')
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete(SEARCH_PARAM)
      next.delete(PAGE_PARAM)
      return next
    })
  }, [setSearchParams])

  const removeSpecialty = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete(SPECIALTY_PARAM)
      next.delete(PAGE_PARAM)
      return next
    })
  }, [setSearchParams])

  const clearFilters = useCallback(() => {
    setSearchInput('')
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete(SEARCH_PARAM)
      next.delete(SPECIALTY_PARAM)
      next.delete(PAGE_PARAM)
      return next
    })
  }, [setSearchParams])

  return {
    filters: { search, specialtySlug, page },
    searchInput,
    setSearchInput,
    setSpecialtySlug,
    setPage,
    clearFilters,
    removeSearch,
    removeSpecialty,
    hasActiveFilters: search !== '' || specialtySlug !== '',
  }
}
