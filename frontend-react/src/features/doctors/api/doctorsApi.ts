import { apiClient } from '../../../api/client'
import type {
  Doctor,
  DoctorListParams,
  DoctorListResult,
  Specialty,
} from '../types'

/**
 * Public doctor directory endpoints.
 *
 * Confirmed against the backend in this workspace:
 * - App mount: `config/urls.py` -> `doctors/` -> `apps/doctors/urls.py` -> `api/v1/`
 * - `apps/doctors/api/v1/urls.py` registers `doctors` viewset + `specialties` list
 * - Viewset: `DoctorPublicApiViewSet` (AllowAny, verified doctors only)
 *   - filters: `specialty__slug` (DjangoFilterBackend)
 *   - search: `search` over first/last name + specialty name (SearchFilter)
 *   - no ordering filter, so sorting is intentionally not exposed
 */
const DOCTORS_PATH = '/doctors/api/v1/doctors/'
const SPECIALTIES_PATH = '/doctors/api/v1/specialties/'

/** Safety cap when walking specialty pages so a bad response cannot loop forever. */
const SPECIALTY_PAGE_LIMIT = 20

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function toOptionalString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

export function toOptionalNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }

  return null
}

export function parseSpecialty(value: unknown): Specialty | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  const name = toOptionalString(value.name)
  const slug = toOptionalString(value.slug)

  if (id === null || name === null || slug === null) {
    return null
  }

  return {
    id,
    name,
    slug,
    description: typeof value.description === 'string' ? value.description : '',
    iconUrl: toOptionalString(value.icon),
  }
}

/**
 * The public listing endpoint filters on `is_verified=True`
 * (`DoctorPublicApiViewSet.get_queryset`) and the serializer omits the flag,
 * so any profile returned here is admin-verified.
 */
const PUBLIC_LISTING_IS_VERIFIED = true

function parseDoctor(value: unknown): Doctor | null {
  if (!isRecord(value)) {
    return null
  }

  const id = toOptionalNumber(value.id)
  if (id === null) {
    return null
  }

  return {
    id,
    name: typeof value.full_name === 'string' ? value.full_name.trim() : '',
    specialty: parseSpecialty(value.specialty),
    bio: typeof value.bio === 'string' ? value.bio.trim() : '',
    consultationFee: toOptionalNumber(value.consultation_fee),
    avatarUrl: toOptionalString(value.avatar),
    isVerified: PUBLIC_LISTING_IS_VERIFIED,
  }
}

export interface ParsedList<T> {
  items: T[]
  count: number
  next: string | null
  previous: string | null
}

/**
 * Narrow adapter over a DRF list response. Accepts either the paginated
 * envelope or a bare array, dropping any malformed rows.
 */
export function parseList<T>(
  payload: unknown,
  parseItem: (value: unknown) => T | null,
  errorMessage = 'Unexpected response from the doctors API.',
): ParsedList<T> {
  const rawResults = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.results)
      ? payload.results
      : null

  if (!rawResults) {
    throw new Error(errorMessage)
  }

  const items = rawResults.flatMap((entry) => {
    const parsed = parseItem(entry)
    return parsed === null ? [] : [parsed]
  })

  if (!isRecord(payload)) {
    return { items, count: items.length, next: null, previous: null }
  }

  return {
    items,
    count: toOptionalNumber(payload.count) ?? items.length,
    next: toOptionalString(payload.next),
    previous: toOptionalString(payload.previous),
  }
}

export async function fetchDoctors(
  params: DoctorListParams,
): Promise<DoctorListResult> {
  const query: Record<string, string> = {}

  if (params.search) {
    query.search = params.search
  }

  if (params.specialtySlug) {
    query.specialty__slug = params.specialtySlug
  }

  if (params.page && params.page > 1) {
    query.page = String(params.page)
  }

  const { data } = await apiClient.get<unknown>(DOCTORS_PATH, { params: query })

  return parseList(data, parseDoctor)
}

/**
 * Fetches every specialty. The list endpoint is paginated, so we follow
 * `next` links (bounded by a safety cap) to build the full filter dropdown.
 */
export async function fetchSpecialties(): Promise<Specialty[]> {
  const specialties: Specialty[] = []
  let page = 1

  while (page <= SPECIALTY_PAGE_LIMIT) {
    const { data } = await apiClient.get<unknown>(
      SPECIALTIES_PATH,
      page > 1 ? { params: { page } } : undefined,
    )

    const { items, next } = parseList(data, parseSpecialty)
    specialties.push(...items)

    if (!next) {
      break
    }

    page += 1
  }

  return specialties
}
