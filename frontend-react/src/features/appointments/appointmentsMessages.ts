export const appointmentsMessages = {
  common: {
    backToDoctors: 'Back to doctors',
    backToDoctorProfile: 'Back to doctor profile',
    viewAppointments: 'View your appointments',
    retry: 'Try again',
    notSpecified: 'Not specified',
  },
  confirmation: {
    eyebrow: 'Booking',
    title: 'Confirm your appointment',
    description:
      'Review the appointment details below before confirming your booking.',
    summaryHeading: 'Appointment summary',
    dateLabel: 'Date',
    timeLabel: 'Time',
    feeLabel: 'Consultation fee',
    notice:
      'Your appointment is not confirmed until you select Confirm appointment. No slot is held while you review this page.',
    confirmButton: 'Confirm appointment',
    confirmingButton: 'Confirming…',
    confirmHelper:
      'Your slot is only reserved after the booking request succeeds.',
    backLink: 'Back to doctor profile',
    loadingTitle: 'Loading appointment details',
    loadingDescription:
      'Please wait while we check the selected time slot.',
    invalidSelectionTitle: 'No valid time slot selected',
    invalidSelectionDescription:
      'Return to a doctor profile and choose an available time slot to continue.',
    slotUnavailableTitle: 'This time slot is no longer available',
    slotUnavailableDescription:
      'Another patient may have booked it, or it may have passed. Please return to the doctor profile and choose another time.',
    chooseAnotherTime: 'Choose another time',
    doctorNotFoundTitle: 'Doctor profile not found',
    doctorNotFoundDescription:
      'The doctor profile for this appointment could not be found or is currently inactive.',
    doctorAccountTitle: 'Patient account required',
    doctorAccountDescription:
      'Doctor accounts cannot book appointments as patients. Please sign in with a patient account to continue.',
    authenticationTitle: 'Please sign in again',
    errorTitle: 'We couldn’t load this appointment',
    errorFallback:
      'We could not load the selected time slot. Please try again.',
    doctorErrorFallback:
      'We could not load the doctor profile for this appointment. Please try again.',
    ambiguousTitle: 'We couldn’t confirm your booking',
    validationTitle: 'Please review your booking',
    forbiddenTitle: 'Booking not allowed',
    notFoundTitle: 'Appointment or slot not found',
    unknownTitle: 'Booking could not be completed',
    errors: {
      slotUnavailable:
        'This time slot is no longer available. Please choose another time.',
      authentication:
        'Your session has expired. Please sign in again to confirm your appointment.',
      ambiguous:
        'We couldn’t confirm whether your booking was completed. Please check your appointments before trying again.',
      validation: 'Please review your booking details and try again.',
      forbidden: 'You do not have permission to book this appointment.',
      notFound: 'This time slot or appointment could not be found.',
      unknown:
        'Something went wrong while booking your appointment. Please try again.',
    },
    actions: {
      checkAvailability: 'Check availability again',
      checkAppointments: 'Check your appointments',
      signInAgain: 'Sign in again',
    },
    live: {
      confirming: 'Confirming your appointment…',
      slotUnavailable: 'This time slot is no longer available.',
      bookingError: 'Booking could not be completed.',
    },
  },
  success: {
    eyebrow: 'Booking',
    title: 'Appointment request received',
    titleConfirmed: 'Appointment confirmed',
    titleDefault: 'Appointment details',
    description:
      'Your booking has been created. Payment has not been completed.',
    descriptionConfirmed:
      'Your appointment is confirmed. Payment has not been completed.',
    descriptionDefault:
      'Review the latest status of your appointment below.',
    summaryHeading: 'Appointment summary',
    detailsHeading: 'Booking details',
    statusLabel: 'Status',
    trackingCodeLabel: 'Tracking code',
    patientLabel: 'Patient',
    bookedOnLabel: 'Booked on',
    paymentNote:
      'Booking and payment are separate. This page does not confirm payment.',
    loadingTitle: 'Loading your appointment',
    loadingDescription:
      'Please wait while we retrieve the latest appointment details.',
    errorTitle: 'We couldn’t load your appointment',
    errorFallback:
      'We could not retrieve the appointment details. Please check your appointments.',
    invalidTrackingTitle: 'Appointment reference not found',
    invalidTrackingDescription:
      'The appointment reference in this link is invalid. Please check your appointments.',
    notFoundTitle: 'Appointment not found',
    notFoundDescription:
      'This appointment could not be found, or you do not have access to it.',
    slotUnavailable:
      'Time slot details are not available for this appointment.',
    statusLabels: {
      PENDING: 'Pending confirmation',
      CONFIRMED: 'Confirmed',
      COMPLETED: 'Completed',
      CANCELLED: 'Cancelled',
      CANCELLED_PATIENT: 'Cancelled by patient',
      CANCELLED_DOCTOR: 'Cancelled by doctor',
      NO_SHOW: 'No show',
    },
    unknownStatus: 'Status unavailable',
    viewDoctorProfile: 'View doctor profile',
  },
} as const
