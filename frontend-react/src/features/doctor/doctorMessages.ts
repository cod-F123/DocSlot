/**
 * User-facing copy for the doctor workspace.
 *
 * Kept in a single module so strings stay easy to extract for internationalization.
 */
export const doctorMessages = {
  navigation: {
    label: 'Doctor navigation',
    openMenu: 'Open doctor navigation',
    closeMenu: 'Close doctor navigation',
    heading: 'Doctor workspace',
    overview: 'Overview',
    appointments: 'Appointments',
    schedule: 'My Schedule',
    profile: 'Doctor Profile',
    signOut: 'Sign out',
  },
  header: {
    fallbackName: 'Doctor',
    loadingProfile: 'Loading profile…',
    noSpecialty: 'Specialty not set',
    verified: 'Verified',
    pendingReview: 'Pending review',
  },
  verification: {
    pendingTitle: 'Profile under review',
    pendingDescription:
      'Your profile is currently under review by DocSlot administrators. Public bookings will become active once verified.',
  },
  dashboard: {
    eyebrow: 'Doctor dashboard',
    greeting: 'Welcome back',
    greetingWithName: (name: string) => `Welcome back, ${name}`,
    description:
      'Review today’s schedule, upcoming visits and your verification status.',
    statsHeading: 'Practice overview',
    todayAppointments: 'Today’s appointments',
    upcomingAppointments: 'Upcoming appointments',
    verificationStatus: 'Verification status',
    verifiedValue: 'Verified',
    pendingValue: 'Pending review',
    statusUnavailable: 'Status unavailable',
    partialData: 'Partial data',
    nextPatientHeading: 'Next patient today',
    nextPatientAt: (time: string) => `Today at ${time}`,
    recentHeading: 'Recent appointments',
    viewAll: 'View all appointments',
    loading: 'Loading your dashboard…',
    errorTitle: 'We couldn’t load your dashboard',
    errorFallback:
      'We could not retrieve your dashboard data. Please try again.',
    retry: 'Try again',
    incompleteNotice: (shown: number, total: number) =>
      `Showing ${shown} of ${total} appointments. Counts may be incomplete.`,
    emptyTitle: 'No appointments scheduled yet',
    emptyDescription:
      'Patient bookings will appear here once they are scheduled.',
  },
  appointments: {
    eyebrow: 'Appointments',
    title: 'Appointment queue',
    description:
      'Review patient bookings, upcoming visits and past appointments.',
    tabsLabel: 'Appointment filters',
    tabUpcoming: 'Upcoming',
    tabPast: 'Past',
    tabCancelled: 'Cancelled',
    loading: 'Loading appointments…',
    errorTitle: 'We couldn’t load appointments',
    errorFallback:
      'We could not retrieve your appointments. Please try again.',
    retry: 'Try again',
    incompleteNotice: (shown: number, total: number) =>
      `Showing ${shown} of ${total} appointments.`,
    emptyAllTitle: 'No appointments scheduled yet',
    emptyAllDescription:
      'Patient bookings will appear here once they are scheduled.',
    emptyUpcomingTitle: 'No upcoming appointments',
    emptyUpcomingDescription:
      'New patient bookings will appear here once they are scheduled.',
    emptyPastTitle: 'No past appointments',
    emptyPastDescription:
      'Completed and past appointments will appear here.',
    emptyCancelledTitle: 'No cancelled appointments',
    emptyCancelledDescription:
      'Cancelled appointments will appear here.',
  },
  appointment: {
    unknownPatient: 'Patient details unavailable',
    patientFallback: (id: number) => `Patient #${id}`,
    dateLabel: 'Date',
    timeLabel: 'Time',
    notesLabel: 'Patient notes',
    cancellationLabel: 'Cancellation reason',
    bookedOnLabel: 'Booked on',
    trackingLabel: 'Tracking code',
  },
  schedule: {
    eyebrow: 'Availability',
    title: 'My schedule',
    description:
      'Review your weekly working hours and published time slots.',
    loading: 'Loading your schedule…',
    errorTitle: 'We couldn’t load your schedule',
    errorFallback:
      'We could not retrieve your schedule. Please try again.',
    retry: 'Try again',
    workingHoursHeading: 'Weekly working hours',
    workingHoursDescription:
      'Recurring shifts used to generate appointment slots.',
    workingHoursEmptyTitle: 'No working hours set',
    workingHoursEmptyDescription:
      'Add your first weekly shift to start generating appointment slots.',
    addSchedule: 'Create New Schedule',
    createModalTitle: 'Create new schedule',
    createModalDescription:
      'Add a recurring weekly shift. Appointment slots are generated automatically for the coming weeks.',
    dayLabel: 'Day of week',
    dayPlaceholder: 'Select a day',
    startTimeLabel: 'Start time',
    endTimeLabel: 'End time',
    slotDurationLabel: 'Slot duration',
    slotDurationOption: (minutes: number) => `${minutes} minutes`,
    cancel: 'Cancel',
    createSubmit: 'Create schedule',
    creating: 'Creating…',
    createSuccess:
      'Schedule created. Appointment slots will be generated automatically.',
    createErrorFallback:
      'We could not create your schedule. Please try again.',
    closeModal: 'Close dialog',
    createValidation: {
      dayRequired: 'Select a day of the week.',
      dayInvalid: 'Select a valid day of the week.',
      startRequired: 'Enter a start time.',
      startInvalid: 'Enter a valid start time.',
      endRequired: 'Enter an end time.',
      endInvalid: 'Enter a valid end time.',
      endAfterStart: 'End time must be later than start time.',
      durationRequired: 'Select a slot duration.',
      durationInvalid: 'Select a valid slot duration.',
      windowNotDivisible:
        'The shift length must be evenly divisible by the slot duration.',
    },
    slotsHeading: 'Upcoming available slots',
    slotsDescription: 'Public time slots currently open for booking.',
    slotsLoading: 'Loading available slots…',
    slotsErrorTitle: 'We couldn’t load available slots',
    slotsErrorFallback:
      'We could not retrieve your available time slots. Please try again.',
    slotsEmptyTitle: 'No available slots',
    slotsEmptyDescription:
      'Time slots are generated automatically from your weekly schedule template. Once your schedule is active and your profile is verified, available slots will appear here.',
    slotsCount: (count: number) =>
      `${count} slot${count === 1 ? '' : 's'} available`,
    slotDuration: (minutes: number) => `${minutes} min`,
    active: 'Active',
    inactive: 'Inactive',
    activate: 'Activate',
    deactivate: 'Deactivate',
    activating: 'Activating…',
    deactivating: 'Deactivating…',
    activatedSuccess: 'Schedule activated.',
    deactivatedSuccess: 'Schedule deactivated.',
    toggleErrorFallback:
      'We could not update this schedule. Please try again.',
    deleteAction: 'Delete',
    deleting: 'Deleting…',
    deleteModalTitle: 'Delete schedule',
    deleteModalDescription: (day: string, time: string) =>
      `Delete your ${day} shift (${time})? Appointment slots generated from this schedule will no longer be available for booking. This action cannot be undone.`,
    deleteConfirm: 'Delete schedule',
    deleteSuccess: 'Schedule deleted.',
    deleteErrorFallback:
      'We could not delete this schedule. Please try again.',
    toggleAriaLabel: (action: string, day: string, time: string) =>
      `${action} ${day} ${time} schedule`,
    deleteAriaLabel: (day: string, time: string) =>
      `Delete ${day} ${time} schedule`,
    unknownDay: 'Day',
    dayLabels: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
    slotStatus: {
      available: 'Available',
      pending: 'Pending',
      booked: 'Booked',
      cancelled: 'Cancelled',
    },
    unverifiedNotice:
      'Your schedule is saved, but public slot activation requires admin verification.',
  },
  profile: {
    eyebrow: 'Profile',
    createTitle: 'Complete Your Doctor Profile',
    createDescription:
      'Add your professional details to finish setting up your doctor account.',
    editTitle: 'Doctor Profile Settings',
    editDescription:
      'Manage the professional details patients see on your profile.',
    loading: 'Loading your profile…',
    errorTitle: 'We couldn’t load your profile',
    errorFallback:
      'We could not retrieve your doctor profile. Please try again.',
    retry: 'Try again',
    notFoundTitle: 'Doctor profile not found',
    notFoundDescription:
      'We could not find a doctor profile for your account. Please contact DocSlot support.',
    formHeading: 'Professional details',
    createFormDescription:
      'Enter your license number and practice details to get started.',
    formDescription:
      'Update your specialty, consultation fee and biography.',
    specialtyLabel: 'Specialty',
    specialtyPlaceholder: 'Select a specialty',
    specialtyLoading: 'Loading specialties…',
    specialtyError:
      'Specialties could not be loaded. You can still update other fields.',
    consultationFeeLabel: 'Consultation fee',
    consultationFeePlaceholder: '0.00',
    consultationFeeHint: 'Enter the fee in USD, up to two decimal places.',
    bioLabel: 'Biography',
    bioPlaceholder:
      'Tell patients about your experience and approach to care.',
    licenseLabel: 'Medical license number',
    licenseCreateHelper:
      'Enter the license number issued by your medical board.',
    licenseUnverifiedHelper:
      'Editable until your profile is verified by an administrator.',
    licenseLockedHelper:
      'Your license has been verified by DocSlot administrators and can no longer be modified. Contact support for assistance.',
    verifiedLockedBadge: 'Verified & Locked',
    avatarLabel: 'Profile photo',
    avatarHint: 'JPEG or PNG, up to 5 MB.',
    avatarChoose: 'Choose photo',
    avatarChange: 'Change photo',
    avatarRemove: 'Remove',
    avatarPreviewAlt: 'Profile photo preview',
    createButton: 'Save & Complete Profile',
    save: 'Save changes',
    saving: 'Saving…',
    success: 'Your profile has been updated.',
    createSuccess: 'Your doctor profile has been created.',
    saveErrorFallback:
      'We could not save your profile changes. Please try again.',
    createErrorFallback:
      'We could not create your doctor profile. Please try again.',
    validation: {
      avatarType: 'Please select a JPEG or PNG image.',
      avatarSize: 'Image must be 5 MB or smaller.',
      licenseRequired: 'Enter your medical license number.',
      licenseTooLong: 'Medical license number must be 50 characters or fewer.',
      specialtyRequired: 'Select a specialty.',
      specialtyInvalid: 'Select a valid specialty.',
      feeRequired: 'Enter a consultation fee.',
      feeInvalid: 'Enter a valid amount with up to two decimal places.',
      feeTooLarge: 'Consultation fee is too large.',
    },
  },
} as const
