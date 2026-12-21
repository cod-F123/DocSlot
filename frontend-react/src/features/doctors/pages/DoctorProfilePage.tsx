import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { getApiErrorMessage } from '../../../api/errors'
import { cn } from '../../../lib/utils'
import { useAuth } from '../../auth/context/authContext'
import { isDoctorNotFoundError } from '../api/doctorDetailApi'
import { BookingSummaryCard } from '../components/BookingSummaryCard'
import { DateSelectorStrip } from '../components/DateSelectorStrip'
import { DoctorBioSection } from '../components/DoctorBioSection'
import { DoctorProfileHeader } from '../components/DoctorProfileHeader'
import {
  DoctorProfileSkeleton,
  DoctorScheduleSkeleton,
} from '../components/DoctorProfileSkeleton'
import {
  DoctorProfileErrorState,
  DoctorProfileNotFoundState,
} from '../components/DoctorProfileStates'
import { TimeSlotGrid } from '../components/TimeSlotGrid'
import {
  focusRing,
  secondaryButtonClassName,
} from '../components/doctorStyles'
import { doctorsMessages } from '../doctorsMessages'
import { useDoctorProfile } from '../hooks/useDoctorProfile'
import { useDoctorSlots } from '../hooks/useDoctorSlots'
import type { TimeSlot } from '../types'
import {
  filterSlotsToDateWindow,
  formatDateKey,
  formatDoctorShortName,
  getConsultationDurationMinutes,
  getUpcomingDateKeys,
  groupSlotsByDate,
  isSlotAvailable,
  summarizeAvailability,
} from '../utils/doctorProfileFormat'

function parseDoctorId(rawId: string | undefined): number | null {
  if (!rawId) {
    return null
  }

  const parsed = Number(rawId)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function getBackTo(locationState: unknown): string {
  if (
    typeof locationState === 'object' &&
    locationState !== null &&
    'from' in locationState
  ) {
    const from = locationState.from
    if (
      typeof from === 'string' &&
      (from === '/doctors' || from.startsWith('/doctors?'))
    ) {
      return from
    }
  }

  return '/doctors'
}

export function DoctorProfilePage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth()

  const doctorId = parseDoctorId(id)
  const backTo = getBackTo(location.state)

  const doctorQuery = useDoctorProfile(doctorId)
  const slotsQuery = useDoctorSlots(doctorId)

  const today = useMemo(() => new Date(), [])
  const todayKey = formatDateKey(today)
  const dateKeys = useMemo(() => getUpcomingDateKeys(today), [today])

  const windowSlots = useMemo(() => {
    if (!slotsQuery.data) {
      return []
    }

    return filterSlotsToDateWindow(slotsQuery.data, dateKeys)
  }, [slotsQuery.data, dateKeys])

  const slotsByDate = useMemo(
    () => groupSlotsByDate(windowSlots),
    [windowSlots],
  )

  const availableDates = useMemo(() => {
    const now = new Date()
    const available = new Set<string>()

    for (const [date, slots] of slotsByDate) {
      if (slots.some((slot) => isSlotAvailable(slot, now))) {
        available.add(date)
      }
    }

    return available
  }, [slotsByDate])

  const [userSelectedDate, setUserSelectedDate] = useState<string | null>(null)
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null)

  const defaultDate = useMemo(() => {
    for (const date of dateKeys) {
      if (availableDates.has(date)) {
        return date
      }
    }

    return dateKeys[0] ?? todayKey
  }, [availableDates, dateKeys, todayKey])

  const selectedDate = userSelectedDate ?? defaultDate
  const selectedDateSlots = useMemo(
    () => slotsByDate.get(selectedDate) ?? [],
    [slotsByDate, selectedDate],
  )

  const selectedSlot = useMemo<TimeSlot | null>(() => {
    if (selectedSlotId === null) {
      return null
    }

    return (
      selectedDateSlots.find((slot) => slot.id === selectedSlotId) ?? null
    )
  }, [selectedDateSlots, selectedSlotId])

  const consultationDurationMinutes = useMemo(
    () => getConsultationDurationMinutes(windowSlots),
    [windowSlots],
  )

  const availabilitySummary = useMemo(
    () => summarizeAvailability(windowSlots),
    [windowSlots],
  )

  const availabilityStatus = slotsQuery.isPending
    ? 'loading'
    : slotsQuery.isError
      ? 'error'
      : 'ready'

  const handleSelectDate = (date: string) => {
    setUserSelectedDate(date)
    setSelectedSlotId(null)
  }

  const handleSelectSlot = (slot: TimeSlot) => {
    setSelectedSlotId(slot.id)
  }

  const handleBook = () => {
    if (!selectedSlot || !doctorId) {
      return
    }

    const params = new URLSearchParams({
      slot_id: String(selectedSlot.id),
      doctor_id: String(doctorId),
      date: selectedSlot.date,
      start_time: selectedSlot.startTime,
    })
    const bookingUrl = `/appointments/book?${params.toString()}`

    if (isAuthenticated) {
      navigate(bookingUrl)
    } else {
      navigate(`/login?redirect=${encodeURIComponent(bookingUrl)}`, {
        state: { from: bookingUrl },
      })
    }
  }

  if (doctorId === null) {
    return <DoctorProfileNotFoundState backTo={backTo} />
  }

  if (doctorQuery.isPending) {
    return (
      <>
        <span role="status" className="sr-only">
          {doctorsMessages.detail.loading}
        </span>
        <DoctorProfileSkeleton />
      </>
    )
  }

  if (doctorQuery.isError) {
    if (isDoctorNotFoundError(doctorQuery.error)) {
      return <DoctorProfileNotFoundState backTo={backTo} />
    }

    return (
      <DoctorProfileErrorState
        message={getApiErrorMessage(
          doctorQuery.error,
          doctorsMessages.detail.error.fallback,
        )}
        onRetry={() => {
          void doctorQuery.refetch()
        }}
      />
    )
  }

  const doctor = doctorQuery.data
  const breadcrumbCurrent = formatDoctorShortName(doctor.name)

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={doctorsMessages.detail.breadcrumb.label}>
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
            <li>
              <Link
                to="/"
                className={cn('rounded hover:text-blue-700', focusRing)}
              >
                {doctorsMessages.detail.breadcrumb.home}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4" />
            </li>
            <li>
              <Link
                to={backTo}
                className={cn('rounded hover:text-blue-700', focusRing)}
              >
                {doctorsMessages.detail.breadcrumb.doctors}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-4 w-4" />
            </li>
            <li aria-current="page" className="font-medium text-slate-900">
              {breadcrumbCurrent}
            </li>
          </ol>
        </nav>

        <Link to={backTo} className={secondaryButtonClassName}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {doctorsMessages.detail.backToDoctors}
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-6">
          <DoctorProfileHeader
            doctor={doctor}
            consultationDurationMinutes={consultationDurationMinutes}
          />
          <DoctorBioSection
            doctor={doctor}
            workingDays={availabilitySummary.workingDays}
            workingHours={availabilitySummary.hours}
            availabilityStatus={availabilityStatus}
          />
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <section
            aria-labelledby="doctor-schedule-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="doctor-schedule-heading"
                className="text-lg font-semibold tracking-tight text-slate-900"
              >
                {doctorsMessages.detail.schedule.heading}
              </h2>
              {slotsQuery.isFetching && !slotsQuery.isPending && (
                <span className="text-xs text-slate-400">
                  {doctorsMessages.detail.schedule.refreshing}
                </span>
              )}
            </div>

            {slotsQuery.isPending ? (
              <div className="mt-4">
                <DoctorScheduleSkeleton />
              </div>
            ) : slotsQuery.isError ? (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
              >
                <p className="font-medium">
                  {doctorsMessages.detail.schedule.errorTitle}
                </p>
                <p className="mt-1 text-rose-600">
                  {getApiErrorMessage(
                    slotsQuery.error,
                    doctorsMessages.detail.schedule.errorFallback,
                  )}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void slotsQuery.refetch()
                  }}
                  className={cn(secondaryButtonClassName, 'mt-3')}
                >
                  {doctorsMessages.detail.error.retry}
                </button>
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm text-slate-600">
                  {doctorsMessages.detail.schedule.description}
                </p>

                <div className="mt-4">
                  <DateSelectorStrip
                    dates={dateKeys}
                    selectedDate={selectedDate}
                    availableDates={availableDates}
                    todayKey={todayKey}
                    onSelectDate={handleSelectDate}
                  />
                </div>

                <div className="mt-5">
                  <TimeSlotGrid
                    date={selectedDate}
                    slots={selectedDateSlots}
                    selectedSlotId={selectedSlotId}
                    onSelectSlot={handleSelectSlot}
                  />
                </div>

                <BookingSummaryCard
                  selectedSlot={selectedSlot}
                  consultationFee={doctor.consultationFee}
                  isAuthenticated={isAuthenticated}
                  isAuthLoading={isAuthLoading}
                  onBook={handleBook}
                />
              </>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
