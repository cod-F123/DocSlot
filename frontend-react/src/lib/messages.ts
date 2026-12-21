export const messages = {
  appName: 'DocSlot',
  navigation: {
    doctors: 'Doctors',
    appointments: 'Appointments',
    login: 'Log in',
    register: 'Sign up',
  },
  pages: {
    forgotPassword: {
      title: 'Reset your password',
      description:
        'Password recovery will be available soon. Please contact support if you need help accessing your account.',
    },
    appointments: {
      title: 'My appointments',
      description:
        'View and manage your upcoming appointments. This is a placeholder for the appointments list.',
    },
    booking: {
      title: 'Confirm your appointment',
      description:
        'Review the time slot you selected before continuing to booking.',
      emptyTitle: 'No appointment slot selected',
      emptyDescription:
        'Choose an available time from a doctor profile to start a booking.',
      backToDoctors: 'Back to doctors',
      dateLabel: 'Date',
      timeLabel: 'Time',
      slotLabel: 'Slot ID',
      doctorLabel: 'Doctor ID',
      placeholderNote:
        'Booking confirmation and payment are not connected in this build yet. Your selected slot details are preserved here for the next checkout step.',
      backToProfile: 'Back to doctor profile',
    },
    notFound: {
      title: 'Page not found',
      description: 'The page you are looking for does not exist.',
      action: 'Back to doctors',
    },
  },
} as const
