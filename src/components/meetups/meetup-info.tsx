import { getLanguageName } from '@/lib/constants/languages'
import { getDisplayName } from '@/lib/display-name'
import { formatDateTime } from '@/lib/format'
import type { MeetupDetail } from '@/lib/meetups'

type MeetupInfoProps = {
  meetup: MeetupDetail
  // Show when the meetup was requested, accepted, confirmed… (the "meetups" detail pages).
  showTimeline?: boolean
}

// Meetup details: language, date, place, status and (optionally) every timestamp.
export function MeetupInfo({ meetup, showTimeline = false }: MeetupInfoProps) {
  const details = [
    { label: 'Practicing', value: getLanguageName(meetup.practiceLanguageCode) },
    { label: 'When', value: formatDateTime(meetup.scheduledFor) },
    { label: 'Where', value: meetup.location.name },
    { label: 'Status', value: meetup.status.toLowerCase() }
  ]

  // Only the timestamps that are set, oldest first.
  const timeline = [
    { label: 'Requested', date: meetup.invitedAt },
    { label: 'Accepted', date: meetup.acceptedAt },
    { label: 'Declined', date: meetup.refusedAt },
    { label: 'Canceled', date: meetup.canceledAt },
    {
      label: `${getDisplayName(meetup.traveler)} said "We met!"`,
      date: meetup.travelerCompletedAt
    },
    {
      label: `${getDisplayName(meetup.localGuide)} said "We met!"`,
      date: meetup.localGuideCompletedAt
    }
  ]
    .filter((entry): entry is { label: string; date: Date } => entry.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  return (
    <section className="grid gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-lg font-semibold">Meetup</h2>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        {details.map((detail) => (
          <div key={detail.label} className="contents">
            <dt className="text-muted-foreground">{detail.label}</dt>
            <dd>{detail.value}</dd>
          </div>
        ))}
      </dl>
      {showTimeline ? (
        <ol className="grid gap-1 border-t pt-3 text-sm">
          {timeline.map((entry) => (
            <li key={entry.label}>
              <span className="text-muted-foreground">{entry.label}:</span>{' '}
              {formatDateTime(entry.date)}
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  )
}
