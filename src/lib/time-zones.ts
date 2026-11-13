// Meetup times are typed and shown in the meetup city's time zone (Location.timeZone, e.g.
// "America/Vancouver"), never in the server's or the browser's: "3:00 PM" means 3:00 PM in that
// city for both people. Plain TypeScript with Intl (no library), so the seed can use it too.

// "YYYY-MM-DD" and "HH:mm" of an instant, as a clock in `timeZone` shows it.
function wallClockParts(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).formatToParts(instant)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value)
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second')
  }
}

// How far `timeZone` is ahead of UTC at that instant, in milliseconds (negative in the Americas).
function offsetMs(instant: Date, timeZone: string) {
  const p = wallClockParts(instant, timeZone)
  const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  return wallAsUtc - Math.floor(instant.getTime() / 1000) * 1000
}

/** "2026-11-14" + "15:00" in "America/Vancouver" → the exact moment (a Date, stored in UTC). */
export function zonedDateTimeToDate(date: string, time: string, timeZone: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute)
  // Guess with the offset at that time, then correct once (the offset can change with DST).
  const guess = wallAsUtc - offsetMs(new Date(wallAsUtc), timeZone)
  return new Date(wallAsUtc - offsetMs(new Date(guess), timeZone))
}

/** Today's date in a time zone, e.g. "2026-11-10". */
export function todayIn(timeZone: string): string {
  // The en-CA locale writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date())
}

/** A date-only value (Prisma @db.Date, stored as midnight UTC) as "YYYY-MM-DD". */
export function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/** "YYYY-MM-DD" → a Date for a @db.Date column. */
export function fromDateString(date: string): Date {
  return new Date(`${date}T00:00:00Z`)
}
