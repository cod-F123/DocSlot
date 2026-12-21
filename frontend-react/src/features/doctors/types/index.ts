/**
 * Doctor directory types.
 *
 * The raw shapes below mirror the Django REST Framework responses served by
 * `apps.doctors.api.v1` (see the backend in this workspace):
 *
 * - GET /doctors/api/v1/doctors/            -> paginated list of doctors
 * - GET /doctors/api/v1/doctors/{id}/       -> single doctor
 * - GET /doctors/api/v1/specialties/        -> paginated list of specialties
 *
 * The API uses DRF's `PageNumberPagination`, so every list endpoint responds
 * with `{ count, next, previous, results }`.
 */

/** Specialty as returned by the public specialties endpoint. */
export interface SpecialtyDto {
  id: number
  name: string
  slug: string
  description: string
  icon: string | null
}

/** Doctor profile as returned by the public doctors endpoint. */
export interface DoctorProfileDto {
  id: number
  full_name: string
  email: string
  specialty: SpecialtyDto | null
  medical_license_number: string
  consultation_fee: string
  bio: string
  avatar: string | null
}

/** DRF page-number pagination envelope. */
export interface PaginatedDto<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

/** Normalized specialty used by the UI. */
export interface Specialty {
  id: number
  name: string
  slug: string
  description: string
  iconUrl: string | null
}

/** Normalized doctor used by the UI (safe, presentational fields only). */
export interface Doctor {
  id: number
  /** May be empty when the backend account has no name set. */
  name: string
  specialty: Specialty | null
  bio: string
  /**
   * Parsed from the decimal string returned by the API. `null` when the value
   * is missing or not a finite number.
   */
  consultationFee: number | null
  avatarUrl: string | null
  /**
   * The public listing endpoint only returns admin-approved profiles, so every
   * doctor surfaced here is verified. The serializer does not expose the flag.
   */
  isVerified: boolean
}

/** Normalized, pagination-aware doctor list. */
export interface DoctorListResult {
  items: Doctor[]
  count: number
  next: string | null
  previous: string | null
}

/** Supported query parameters for the public doctors endpoint. */
export interface DoctorListParams {
  /** Maps to the `search` param (matches doctor name and specialty name). */
  search?: string
  /** Maps to the `specialty__slug` param. */
  specialtySlug?: string
  /** Maps to the DRF `page` param (1-based). */
  page?: number
}
