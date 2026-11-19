import { getCountryName } from '@/lib/constants/countries'

// Date formatting shared by all screens (and emails).

// Timestamps, e.g. "Nov 8, 2026, 3:30 PM" (when a message was sent, when a request was accepted…).
// Server Components format in the server's time zone (UTC on Vercel). Showing the viewer's own
// time zone needs a Client Component — the frontend team can decide how to handle it.
const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short'
})

export function formatDateTime(date: Date) {
  return dateTimeFormat.format(date)
}

/**
 * When a meetup takes place, in its city's time zone (see src/lib/time-zones.ts),
 * e.g. "Sat, Nov 14, 2026, 3:00 PM (Vancouver time)".
 */
export function formatMeetupTime(date: Date, location: { name: string; timeZone: string }) {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: location.timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date)
  return `${formatted} (${location.name} time)`
}

// Dates without a time (Prisma @db.Date, stored as midnight UTC), e.g. "Nov 14, 2026".
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

export function formatDate(date: Date) {
  return dateFormat.format(date)
}

/** A traveler's available days, e.g. "Nov 14, 2026 – Nov 20, 2026" (or one date). */
export function formatDateRange(from: Date, until: Date) {
  const start = formatDate(from)
  const end = formatDate(until)
  return start === end ? start : `${start} – ${end}`
}

/** A day in a time zone, e.g. "Nov 8" (the steps of a meetup, in its city). */
export function formatMonthDay(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric' }).format(date)
}

/** A day heading in a chat, in the meetup's city: "Today", "Yesterday" or e.g. "Sat, Nov 8". */
export function formatChatDay(date: Date, timeZone: string, now = new Date()) {
  const day = (value: Date) => value.toLocaleDateString('en-CA', { timeZone })
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  if (day(date) === day(now)) return 'Today'
  if (day(date) === day(yesterday)) return 'Yesterday'
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(date)
}

/** "Canada · Traveler": where a traveler is from, shown under their name on local screens. */
export function formatTravelerOrigin(traveler: { profile: { nationalityCode: string } | null }) {
  return traveler.profile
    ? `${getCountryName(traveler.profile.nationalityCode)} · Traveler`
    : 'Traveler'
}

/** An average rating with one decimal, e.g. "4.7". */
export function formatRating(average: number) {
  return average.toFixed(1)
}
