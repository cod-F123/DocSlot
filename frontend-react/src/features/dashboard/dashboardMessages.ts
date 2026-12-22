/**
 * User-facing copy for the authenticated account area.
 *
 * Kept in a single module so strings stay easy to extract for internationalization.
 */
export const dashboardMessages = {
  navigation: {
    label: 'Account navigation',
    openMenu: 'Open account navigation',
    closeMenu: 'Close account navigation',
    heading: 'Account',
    overview: 'Overview',
    appointments: 'My appointments',
    profile: 'Profile settings',
    signOut: 'Sign out',
  },
  welcome: {
    eyebrow: 'Your account',
    greeting: 'Welcome back',
    greetingWithName: (name: string) => `Welcome back, ${name}`,
    description:
      'Review your appointments and keep your account details up to date.',
    findDoctors: 'Find a doctor',
  },
  summary: {
    heading: 'Account overview',
    total: 'Total appointments',
    upcoming: 'Upcoming appointments',
    past: 'Past & cancelled',
    incompleteNote:
      'Detailed counts are unavailable because not all appointments could be loaded.',
  },
  appointments: {
    eyebrow: 'Appointments',
    overviewHeading: 'Upcoming appointments',
    pastHeading: 'Past appointments',
    pageTitle: 'My appointments',
    pageDescription:
      'View your upcoming visits and review past or cancelled appointments.',
    viewAll: 'View all appointments',
    tabsLabel: 'Appointment filters',
    tabUpcoming: 'Upcoming',
    tabPast: 'Past & cancelled',
    loading: 'Loading your appointments…',
    errorTitle: 'We couldn’t load your appointments',
    errorFallback:
      'We could not retrieve your appointments. Please try again.',
    retry: 'Try again',
    incompleteNotice: (shown: number, total: number) =>
      `Showing the most recent ${shown} of ${total} appointments.`,
    emptyAllTitle: 'No appointments yet',
    emptyAllDescription:
      'When you book a visit, it will appear here with its date, doctor and status.',
    emptyUpcomingTitle: 'No upcoming appointments',
    emptyUpcomingDescription:
      'You have no upcoming visits scheduled. Find a doctor to book your next appointment.',
    emptyPastTitle: 'No past appointments',
    emptyPastDescription:
      'Completed, cancelled and past appointments will appear here.',
    findDoctor: 'Find a doctor',
  },
  appointment: {
    unknownDoctor: 'Doctor',
    dateLabel: 'Date',
    timeLabel: 'Time',
    feeLabel: 'Consultation fee',
    viewDetails: 'View details',
    viewDetailsLabel: (doctor: string, date: string) =>
      `View details for appointment with ${doctor} on ${date}`,
  },
  profile: {
    eyebrow: 'Account',
    title: 'Profile settings',
    description: 'Update the name shown on your DocSlot account.',
    loading: 'Loading your profile…',
    errorTitle: 'We couldn’t load your profile',
    loadErrorFallback:
      'We could not retrieve your account details. Please try again.',
    retry: 'Try again',
    accountInfoHeading: 'Account information',
    emailLabel: 'Email address',
    roleLabel: 'Account type',
    fullNameLabel: 'Full name',
    notSet: 'Not set',
    roleLabels: {
      PATIENT: 'Patient',
      DOCTOR: 'Doctor',
    },
    readOnlyNote:
      'Your email address and account type cannot be changed here.',
    editHeading: 'Edit profile',
    editDescription:
      'Only your first and last name can be updated. Leave a field blank to remove it.',
    firstNameLabel: 'First name',
    firstNamePlaceholder: 'Jane',
    lastNameLabel: 'Last name',
    lastNamePlaceholder: 'Doe',
    save: 'Save changes',
    saving: 'Saving…',
    success: 'Your profile has been updated.',
    saveErrorFallback:
      'We could not save your profile changes. Please try again.',
    validation: {
      firstNameMax: 'First name must be 50 characters or fewer.',
      lastNameMax: 'Last name must be 50 characters or fewer.',
    },
  },
  roleNotice: {
    doctorTitle: 'Doctor dashboard coming soon',
    doctorDescription:
      'This area is for patient accounts. A dedicated doctor dashboard is not available yet, so patient appointment tools are hidden here.',
    genericTitle: 'This area is for patient accounts',
    genericDescription:
      'Your account type does not have access to the patient dashboard. You can still browse doctors or sign out.',
    browseDoctors: 'Browse doctors',
  },
} as const
