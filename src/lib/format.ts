// Date formatting shared by all screens, e.g. "Nov 8, 2026, 3:30 PM".
// Server Components format in the server's time zone (UTC on Vercel). Showing the viewer's own
// time zone needs a Client Component — the frontend team can decide how to handle it.
const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeStyle: 'short'
})

export function formatDateTime(date: Date) {
  return dateTimeFormat.format(date)
}
