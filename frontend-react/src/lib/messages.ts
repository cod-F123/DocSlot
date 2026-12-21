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
    notFound: {
      title: 'Page not found',
      description: 'The page you are looking for does not exist.',
      action: 'Back to doctors',
    },
  },
} as const
