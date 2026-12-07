import type { Metadata } from 'next'

import { SwitchModeButton } from '@/components/layout/switch-mode-button'
import { MeetupCard } from '@/components/meetups/meetup-card'
import { MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { MeetupTabs } from '@/components/meetups/meetup-tabs'
import { ReviewChips } from '@/components/reviews/review-chips'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatMeetupTime } from '@/lib/format'
import { getMeetupList, isExpiredRequest, type MeetupListItem } from '@/lib/meetups'
import { getMeetupReviewFlags } from '@/lib/reviews'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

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

  // "Review given" / "Review received" chips on past meetups.
  const reviewFlags = await getMeetupReviewFlags(
    userId,
    finished.map((meetup) => meetup.id)
  )

  return (
    <div className="grid gap-3">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Meetups</h1>
        <SwitchModeButton to="local" />
      </header>

      <MeetupTabs basePath="/traveler/meetups" current={tab} />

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
                photoUrl={meetup.localGuide.profile?.photoUrl ?? null}
                character={getAvatarCode(
                  meetup.localGuide.id,
                  meetup.localGuide.profile?.avatarCode
                )}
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
                      <ReviewChips
                        given={reviewFlags.given.has(meetup.id)}
                        received={reviewFlags.received.has(meetup.id)}
                      />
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
