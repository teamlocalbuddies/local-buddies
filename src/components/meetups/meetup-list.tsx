import Link from 'next/link'

import { getLanguageName } from '@/lib/constants/languages'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatMeetupTime } from '@/lib/format'
import { hasOpenProposal, type MeetupListItem, type MeetupRole } from '@/lib/meetups'

type MeetupListProps = {
  meetups: MeetupListItem[]
  // Which side the logged-in user is on: we show the *other* person's name.
  viewerRole: MeetupRole
  // Each item links to `${hrefBase}/${meetup.id}`.
  hrefBase: string
  emptyText: string
}

// Plain list of meetups. Used by /local/requests, /local/meetups and /traveler/meetups.
export function MeetupList({ meetups, viewerRole, hrefBase, emptyText }: MeetupListProps) {
  if (meetups.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyText}</p>
  }

  return (
    <ul className="grid gap-3">
      {meetups.map((meetup) => {
        const otherPerson = viewerRole === 'traveler' ? meetup.localGuide : meetup.traveler
        const firstMessage = meetup.messages[0]?.body

        return (
          <li key={meetup.id}>
            <Link
              href={`${hrefBase}/${meetup.id}`}
              className="grid gap-1 rounded-xl border bg-card p-4 hover:bg-muted"
            >
              <span className="text-lg font-semibold">{getDisplayName(otherPerson)}</span>
              <span className="text-sm">
                {meetup.scheduledFor
                  ? formatMeetupTime(meetup.scheduledFor, meetup.location)
                  : `Available ${formatDateRange(meetup.availableFrom, meetup.availableUntil)} · ${meetup.location.name}`}
              </span>
              {meetup.status === 'IN_TALKS' && hasOpenProposal(meetup) ? (
                <span className="text-xs font-medium text-muted-foreground">Time proposed</span>
              ) : null}
              <span className="text-sm">
                Practicing {getLanguageName(meetup.practiceLanguageCode)}
              </span>
              {firstMessage ? (
                <span className="line-clamp-2 text-sm text-muted-foreground">{firstMessage}</span>
              ) : null}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
