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
    unknownDoctorName: 'Doctor',
    verified: 'Verified profile',
    consultationFeeLabel: 'Consultation fee',
    feeNotSpecified: 'Not specified',
    consultationDuration: (minutes: number) => `${minutes}-min consultation`,
    loading: 'Loading doctor profile…',
    backToDoctors: 'Back to Doctors',
    notSpecified: 'Not specified',
    currencyCode: 'USD',
    breadcrumb: {
      label: 'Breadcrumb',
      home: 'Home',
      doctors: 'Doctors',
    },
    aboutHeading: (name: string) => `About ${name}`,
    bioEmpty: 'This doctor has not added a biography yet.',
    credentialsHeading: 'Professional details',
    specialtyLabel: 'Medical specialty',
    licenseLabel: 'Medical license',
    workingDaysLabel: 'Working days',
    workingHours: (hours: string) => `General hours: ${hours}`,
    availability: {
      loading: 'Loading availability…',
      error: 'Availability unavailable.',
      none: 'No upcoming availability published.',
    },
    schedule: {
      heading: 'Available schedule',
      description: 'Choose a date and an available time that works for you.',
      refreshing: 'Updating…',
      dateGroupLabel: 'Choose a date',
      dateButtonWithSlots: (date: string) =>
        `Select ${date}, slots available`,
      dateButtonNoSlots: (date: string) =>
        `Select ${date}, no slots available`,
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      emptyTitle: 'No available slots on this date.',
      emptyDescription: 'Please select another day.',
      slotButton: (date: string, time: string) =>
        `Select ${date} at ${time}`,
      slotUnavailable: (date: string, time: string) =>
        `Unavailable: ${date} at ${time}`,
      legendAvailable: 'Available',
      legendSelected: 'Selected',
      legendUnavailable: 'Unavailable',
      errorTitle: 'Availability could not be loaded.',
      errorFallback:
        'We could not load this doctor’s schedule. Please try again.',
    },
    booking: {
      summaryHeading: 'Selected appointment',
      dateLabel: 'Date',
      timeLabel: 'Time',
      durationLabel: 'Duration',
      feeLabel: 'Consultation fee',
      selectPrompt: 'Select an available time slot to continue.',
      bookButton: 'Book Appointment',
      checkingSession: 'Checking session…',
      loginNote: 'You’ll be asked to log in to confirm your booking.',
    },
    error: {
      title: 'We couldn’t load this doctor’s profile',
      fallback:
        'We could not load this doctor’s profile. Please try again.',
      retry: 'Try again',
    },
    notFound: {
      title: 'Doctor profile not found or is currently inactive',
      description:
        'The profile you are looking for may have been removed, or the doctor is no longer accepting patients.',
      action: 'Back to doctors',
    },
  },
} as const
