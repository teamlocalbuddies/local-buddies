import type { Metadata } from 'next'
import Link from 'next/link'

import { SwitchModeButton } from '@/components/layout/switch-mode-button'
import { MeetAgainButton } from '@/components/meetups/meet-again-button'
import { MeetupCard } from '@/components/meetups/meetup-card'
import { MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { getPlaceholderCharacter } from '@/lib/constants/placeholder-guide'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatMeetupTime } from '@/lib/format'
import { getMeetupList, isExpiredRequest, type MeetupListItem } from '@/lib/meetups'
import { requireSession } from '@/lib/session'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

const TABS = [
  { value: 'upcoming', label: 'Upcoming', href: '/traveler/meetups' },
  { value: 'past', label: 'Past', href: '/traveler/meetups?tab=past' }
] as const

function meetupDate(meetup: MeetupListItem) {
  return meetup.scheduledFor ?? meetup.availableUntil
}

function pastNote(meetup: MeetupListItem, guideName: string) {
  if (isExpiredRequest(meetup)) return `${guideName} didn't answer in time`
  if (meetup.status === 'COMPLETED') return `You met ${guideName}`
  if (meetup.status === 'REFUSED') return `${guideName} declined this request`
  return 'This meetup was canceled'
}

export default async function TravelerMeetupsPage({
  searchParams
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const session = await requireSession()
  const userId = session.user.id
  const tab = (await searchParams).tab === 'past' ? 'past' : 'upcoming'

  const [open, scheduled, finished] = await Promise.all([
    getMeetupList({ userId, role: 'traveler', statuses: ['PENDING', 'IN_TALKS'] }),
    getMeetupList({
      userId,
      role: 'traveler',
      statuses: ['SCHEDULED'],
      orderBy: { scheduledFor: 'asc' }
    }),
    getMeetupList({ userId, role: 'traveler', statuses: ['COMPLETED', 'REFUSED', 'CANCELED'] })
  ])

  const meetups =
    tab === 'upcoming'
      ? [...scheduled, ...open.filter((meetup) => !isExpiredRequest(meetup))]
      : [...open.filter(isExpiredRequest), ...finished].sort(
          (a, b) => meetupDate(b).getTime() - meetupDate(a).getTime()
        )

  return (
    <div className="grid gap-3">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Meetups</h1>
        <SwitchModeButton to="local" />
      </header>

      <nav className="flex gap-1 rounded-xl bg-border p-1">
        {TABS.map((item) => (
          <Link
            key={item.value}
            href={item.href}
            aria-current={tab === item.value ? 'page' : undefined}
            className={cn(
              'flex flex-1 justify-center rounded-lg px-3 py-2 text-sm font-semibold',
              tab === item.value ? 'bg-card text-primary' : 'text-secondary-text'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {meetups.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {tab === 'upcoming' ? 'No upcoming meetups.' : 'No past meetups yet.'}
        </p>
      ) : (
        <ul className="grid gap-3">
          {meetups.map((meetup) => (
            <li key={meetup.id}>
              <MeetupCard
                href={`/traveler/meetups/${meetup.id}`}
                name={getDisplayName(meetup.localGuide)}
                character={getPlaceholderCharacter(meetup.localGuide.id)}
                city={meetup.location.name}
                when={
                  meetup.scheduledFor
                    ? formatMeetupTime(meetup.scheduledFor, meetup.location)
                    : formatDateRange(meetup.availableFrom, meetup.availableUntil)
                }
                chip={<MeetupStatusChip meetup={meetup} />}
                footer={
                  tab === 'past' ? (
                    <>
                      <p className="flex-1 text-xs font-medium text-muted-foreground">
                        {pastNote(meetup, getDisplayName(meetup.localGuide))}
                      </p>
                      <MeetAgainButton localGuideId={meetup.localGuide.id} />
                    </>
                  ) : null
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
