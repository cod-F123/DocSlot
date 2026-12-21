/**
 * User-facing copy for the doctors directory.
 *
 * Kept in a single module so strings stay easy to extract for internationalization.
 */
export const doctorsMessages = {
  page: {
    eyebrow: 'Find care',
    heading: 'Find the right doctor for you',
    description:
      'Browse verified doctor profiles and choose the specialist who fits your needs. Every doctor listed here has been reviewed and approved.',
  },
  filters: {
    regionLabel: 'Search and filter doctors',
    searchLabel: 'Search doctors',
    searchPlaceholder: 'Search by doctor or specialty',
    searchHint: 'Search by doctor name or specialty.',
    clearSearch: 'Clear search',
    specialtyLabel: 'Specialty',
    allSpecialties: 'All specialties',
    specialtiesUnavailable:
      'Specialties could not be loaded. You can still search by name.',
    activeLabel: 'Active filters',
    clearAll: 'Clear filters',
    removeSearch: (term: string) => `Remove search filter: ${term}`,
    removeSpecialty: (name: string) => `Remove specialty filter: ${name}`,
  },
  results: {
    heading: 'Available doctors',
    loading: 'Searching for doctors…',
    error: 'Doctors could not be loaded.',
    count: (count: number) => `${count} doctor${count === 1 ? '' : 's'}`,
  },
  card: {
    unknownName: 'Doctor',
    verified: 'Verified',
    consultationFee: 'Consultation fee',
    viewProfile: 'View profile',
  },
  error: {
    title: 'Something went wrong',
    fallback: 'We could not load the doctor list. Please try again.',
    retry: 'Try again',
  },
  empty: {
    title: 'No doctors found',
    description:
      'No doctors match your current search and filters. Try adjusting or clearing them.',
    clearFilters: 'Clear filters',
  },
  pagination: {
    label: 'Doctors pagination',
    previous: 'Previous page',
    next: 'Next page',
    goTo: (page: number) => `Go to page ${page}`,
  },
  detail: {
    title: 'Doctor profile',
    description:
      "This doctor's full profile is not available yet. Detailed profiles and online booking are coming soon.",
    back: 'Back to doctors',
  },
} as const
