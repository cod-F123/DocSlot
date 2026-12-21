import {
  addDays,
  differenceInMinutes,
  format,
  isValid,
  parseISO,
  startOfDay,
} from 'date-fns'
import { doctorsMessages } from '../doctorsMessages'
import type { TimeSlot } from '../types'

const DATE_KEY_FORMAT = 'yyyy-MM-dd'
const CURRENCY_LOCALE = 'en-US'
const CURRENCY_CODE = doctorsMessages.detail.currencyCode

export const SLOT_WINDOW_DAYS = 14

export function formatDateKey(date: Date): string {
  return format(date, DATE_KEY_FORMAT)
}

export function getUpcomingDateKeys(today: Date = new Date()): string[] {
  const start = startOfDay(today)

  return Array.from({ length: SLOT_WINDOW_DAYS }, (_, index) =>
    formatDateKey(addDays(start, index)),
  )
}

export function parseDateKey(dateKey: string): Date {
  return parseISO(dateKey)
}

export function isValidDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value))
}

export function isValidTimeString(value: string): boolean {
  return /^\d{2}:\d{2}(:\d{2})?$/.test(value)
}

export function parseTimeToDate(time: string): Date {
  const [hours = '0', minutes = '0', seconds = '0'] = time.split(':')

  return new Date(
    2000,
    0,
    1,
    Number(hours) || 0,
    Number(minutes) || 0,
    Number(seconds) || 0,
  )
}

export function combineDateAndTime(dateKey: string, time: string): Date {
  const [year = '0', month = '1', day = '1'] = dateKey.split('-')
  const [hours = '0', minutes = '0', seconds = '0'] = time.split(':')

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hours) || 0,
    Number(minutes) || 0,
    Number(seconds) || 0,
  )
}

export function formatTime(time: string): string {
  return format(parseTimeToDate(time), 'hh:mm a')
}

export function formatDateTime(value: string | null): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? null
    : format(date, 'MMM d, yyyy h:mm a')
}

export function formatSlotDate(dateKey: string): string {
  return format(parseDateKey(dateKey), 'EEEE, MMMM d')
}

export function formatSlotDateWithYear(dateKey: string): string {
  return format(parseDateKey(dateKey), 'EEEE, MMMM d, yyyy')
}

export function formatShortDate(dateKey: string): string {
  return format(parseDateKey(dateKey), 'MMM d')
}

export function formatWeekdayShort(dateKey: string): string {
  return format(parseDateKey(dateKey), 'EEE')
}

export function formatDayNumber(dateKey: string): string {
  return format(parseDateKey(dateKey), 'd')
}

export function formatMonthShort(dateKey: string): string {
  return format(parseDateKey(dateKey), 'MMM')
}

export function formatDoctorDisplayName(name: string): string {
  const trimmed = name.trim()

  if (!trimmed) {
    return doctorsMessages.detail.unknownDoctorName
  }

  if (/^dr\.?\s/i.test(trimmed)) {
    return trimmed
  }

  return `Dr. ${trimmed}`
}

export function formatDoctorShortName(name: string): string {
  const trimmed = name.trim()

  if (!trimmed) {
    return doctorsMessages.detail.unknownDoctorName
  }

  const withoutTitle = trimmed.replace(/^dr\.?\s+/i, '').trim()
  const parts = withoutTitle.split(/\s+/).filter(Boolean)
  const last = parts.length > 0 ? parts[parts.length - 1] : withoutTitle

  return last ? `Dr. ${last}` : doctorsMessages.detail.unknownDoctorName
}

export function formatConsultationFee(fee: number | null): string | null {
  if (fee === null || !Number.isFinite(fee) || fee <= 0) {
    return null
  }

  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: 'currency',
    currency: CURRENCY_CODE,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(fee)
}

export function isSlotInPast(
  slot: TimeSlot,
  now: Date = new Date(),
): boolean {
  return (
    combineDateAndTime(slot.date, slot.startTime).getTime() <= now.getTime()
  )
}

export function isSlotAvailable(
  slot: TimeSlot,
  now: Date = new Date(),
): boolean {
  return slot.status === 'AVAILABLE' && !isSlotInPast(slot, now)
}

export function getSlotDurationMinutes(slot: TimeSlot): number | null {
  const start = combineDateAndTime(slot.date, slot.startTime)
  const end = combineDateAndTime(slot.date, slot.endTime)
  const minutes = differenceInMinutes(end, start)

  return minutes > 0 ? minutes : null
}

export function getConsultationDurationMinutes(
  slots: TimeSlot[],
): number | null {
  for (const slot of slots) {
    const duration = getSlotDurationMinutes(slot)
    if (duration !== null) {
      return duration
    }
  }

  return null
}

export interface AvailabilitySummary {
  workingDays: string | null
  hours: string | null
}

export function summarizeAvailability(slots: TimeSlot[]): AvailabilitySummary {
  const now = new Date()
  const availableSlots = slots.filter((slot) => isSlotAvailable(slot, now))
  const firstSlot = availableSlots[0]

  if (!firstSlot) {
    return { workingDays: null, hours: null }
  }

  const days: string[] = []
  let earliestStart = firstSlot.startTime
  let latestEnd = firstSlot.endTime

  for (const slot of availableSlots) {
    const day = formatWeekdayShort(slot.date)
    if (!days.includes(day)) {
      days.push(day)
    }
    if (slot.startTime < earliestStart) {
      earliestStart = slot.startTime
    }
    if (slot.endTime > latestEnd) {
      latestEnd = slot.endTime
    }
  }

  return {
    workingDays: days.join(', '),
    hours: `${formatTime(earliestStart)} – ${formatTime(latestEnd)}`,
  }
}

export function groupSlotsByDate(slots: TimeSlot[]): Map<string, TimeSlot[]> {
  const map = new Map<string, TimeSlot[]>()

  for (const slot of slots) {
    const existing = map.get(slot.date)
    if (existing) {
      existing.push(slot)
    } else {
      map.set(slot.date, [slot])
    }
  }

  for (const dateSlots of map.values()) {
    dateSlots.sort((a, b) => a.startTime.localeCompare(b.startTime))
  }

  return map
}

export function filterSlotsToDateWindow(
  slots: TimeSlot[],
  dateKeys: string[],
): TimeSlot[] {
  const allowedDates = new Set(dateKeys)
  return slots.filter((slot) => allowedDates.has(slot.date))
}
