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
