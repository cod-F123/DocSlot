import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileText,
  HeartPulse,
  LockKeyhole,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react'

export const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'

export interface LandingLink {
  label: string
  to: string
}

export interface IconItem {
  title: string
  description: string
  icon: LucideIcon
  iconClassName: string
}

export interface TrustItem {
  title: string
  icon: LucideIcon
  iconClassName: string
}

export type AppointmentStatusTone = 'emerald' | 'amber' | 'slate'

export interface DashboardAppointment {
  time: string
  patient: string
  status: string
  tone: AppointmentStatusTone
}

export interface FooterColumn {
  title: string
  links: LandingLink[]
}

export const landingNavigation = {
  links: [
    { label: 'Find Doctors', to: '/doctors' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'For Doctors', to: '/#for-doctors' },
    { label: 'About Us', to: '/#about' },
  ] satisfies LandingLink[],
  login: { label: 'Log in', to: '/login' } satisfies LandingLink,
  getStarted: { label: 'Get Started', to: '/register' } satisfies LandingLink,
}

export const heroContent = {
  eyebrow: 'Healthcare made simpler',
  title:
    'Find the right doctor and book your appointment with confidence.',
  description:
    'Discover verified doctors, compare available times, and book your next appointment in just a few simple steps.',
  primaryCta: { label: 'Find a Doctor', to: '/doctors' } satisfies LandingLink,
  secondaryCta: {
    label: 'How It Works',
    to: '/#how-it-works',
  } satisfies LandingLink,
  indicators: [
    { label: 'Verified doctor profiles', icon: BadgeCheck },
    { label: 'Secure booking', icon: ShieldCheck },
  ] satisfies { label: string; icon: LucideIcon }[],
}

export const appointmentPreview = {
  doctor: {
    initials: 'MC',
    name: 'Dr. Maya Carter',
    specialty: 'Cardiology',
    verifiedLabel: 'Verified profile',
    ratingLabel: 'Highly rated',
  },
  dates: [
    { id: 'mon-14', weekday: 'Mon', day: '14' },
    { id: 'tue-15', weekday: 'Tue', day: '15' },
    { id: 'wed-16', weekday: 'Wed', day: '16' },
  ],
  defaultDateId: 'mon-14',
  slots: [
    { time: '09:30 AM', available: true },
    { time: '10:00 AM', available: true },
    { time: '10:30 AM', available: true },
    { time: '11:00 AM', available: false },
  ],
  defaultTime: '10:00 AM',
  confirmation: 'Appointment time selected',
  unavailableLabel: 'Unavailable',
}

export const trustItems: TrustItem[] = [
  {
    title: 'Verified doctor profiles',
    icon: ShieldCheck,
    iconClassName: 'bg-blue-50 text-blue-600',
  },
  {
    title: 'Flexible appointment times',
    icon: CalendarClock,
    iconClassName: 'bg-emerald-50 text-emerald-600',
  },
  {
    title: 'Secure booking experience',
    icon: LockKeyhole,
    iconClassName: 'bg-slate-100 text-slate-600',
  },
  {
    title: 'Patient-focused design',
    icon: HeartPulse,
    iconClassName: 'bg-blue-50 text-blue-600',
  },
]

export const howItWorks = {
  eyebrow: 'How it works',
  title: 'Book an appointment in three simple steps',
  description: 'DocSlot keeps every step clear, calm, and easy to follow.',
  steps: [
    {
      title: 'Search for a doctor',
      description:
        'Browse verified profiles by specialty and find the care that fits your needs.',
      icon: Search,
      iconClassName: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Choose a convenient time',
      description:
        'Compare available dates and pick the appointment slot that works for your schedule.',
      icon: CalendarClock,
      iconClassName: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Confirm your appointment',
      description:
        'Review the details and confirm your booking in just a few simple steps.',
      icon: CheckCircle2,
      iconClassName: 'bg-emerald-50 text-emerald-600',
    },
  ] satisfies IconItem[],
}

export const features = {
  eyebrow: 'Features',
  title: 'Everything you need for a calmer booking experience',
  description:
    'Thoughtful tools for patients and doctors, built around clarity and trust.',
  items: [
    {
      title: 'Verified Doctor Profiles',
      description:
        'Every profile is reviewed so patients can choose a doctor with confidence.',
      icon: BadgeCheck,
      iconClassName: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Real-time Availability',
      description:
        'See open appointment times at a glance without back-and-forth messages.',
      icon: CalendarClock,
      iconClassName: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Secure Appointment Booking',
      description:
        'Your booking details are handled with privacy and care at every step.',
      icon: ShieldCheck,
      iconClassName: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Easy Appointment Management',
      description:
        'View and manage upcoming appointments from one simple, organized place.',
      icon: ClipboardList,
      iconClassName: 'bg-cyan-50 text-cyan-600',
    },
    {
      title: 'Clear Doctor Information',
      description:
        'Specialty, background, and availability are presented in a clear, readable way.',
      icon: FileText,
      iconClassName: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Designed for Patients and Doctors',
      description:
        'A calm, accessible experience that works well for everyone involved.',
      icon: Users,
      iconClassName: 'bg-emerald-50 text-emerald-600',
    },
  ] satisfies IconItem[],
}

export const doctorsCta = {
  eyebrow: 'For doctors',
  title: 'Grow your practice with DocSlot',
  description:
    'Create a professional profile, define your availability, and manage your appointments from one simple workspace.',
  highlights: [
    'Professional profile that builds patient trust',
    'Flexible availability you control',
    'Clear overview of upcoming appointments',
  ],
  cta: { label: 'Join as a Doctor', to: '/register?role=doctor' } satisfies LandingLink,
  dashboard: {
    title: "Today's appointments",
    subtitle: 'A clear view of your day',
    badge: 'Dashboard',
    appointments: [
      {
        time: '09:30 AM',
        patient: 'Jordan Lee',
        status: 'Confirmed',
        tone: 'emerald',
      },
      {
        time: '10:15 AM',
        patient: 'Priya Shah',
        status: 'Pending',
        tone: 'amber',
      },
      {
        time: '11:00 AM',
        patient: 'Alex Morgan',
        status: 'Confirmed',
        tone: 'emerald',
      },
    ] satisfies DashboardAppointment[],
    scheduleTitle: 'Available schedule',
    scheduleBadge: 'Open slots',
    scheduleAction: 'Manage availability',
    availableSlots: ['02:00 PM', '02:30 PM', '03:00 PM'],
  },
}

export const finalCta = {
  title: 'Ready to make your next appointment easier?',
  description: 'Find trusted doctors and choose a time that works for you.',
  cta: { label: 'Find a Doctor', to: '/doctors' } satisfies LandingLink,
}

export const footerContent = {
  description:
    'DocSlot makes it simpler to find trusted doctors and book appointments that fit your life.',
  columns: [
    {
      title: 'Product',
      links: [
        { label: 'Find Doctors', to: '/doctors' },
        { label: 'How It Works', to: '/#how-it-works' },
        { label: 'Appointments', to: '/appointments' },
      ],
    },
    {
      title: 'For Doctors',
      links: [
        { label: 'Join as a Doctor', to: '/register?role=doctor' },
        { label: 'Why DocSlot', to: '/#for-doctors' },
        { label: 'Features', to: '/#features' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Getting Started', to: '/register' },
        { label: 'Log in', to: '/login' },
        { label: 'About Us', to: '/#about' },
      ],
    },
  ] satisfies FooterColumn[],
  copyright: 'DocSlot. All rights reserved.',
}
