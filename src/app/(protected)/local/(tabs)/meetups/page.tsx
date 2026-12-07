import type { Metadata } from 'next'

import { SwitchModeButton } from '@/components/layout/switch-mode-button'
import { MeetupCard } from '@/components/meetups/meetup-card'
import { MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { MeetupTabs } from '@/components/meetups/meetup-tabs'
import { ReviewChips } from '@/components/reviews/review-chips'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatMeetupTime, formatTravelerOrigin } from '@/lib/format'
import { getMeetupList, type MeetupListItem } from '@/lib/meetups'
import { getMeetupReviewFlags } from '@/lib/reviews'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

function meetupDate(meetup: MeetupListItem) {
  return meetup.scheduledFor ?? meetup.availableUntil
}

function pastNote(meetup: MeetupListItem, travelerName: string) {
  if (meetup.status === 'COMPLETED') return `You met ${travelerName}`
  if (meetup.status === 'REFUSED') return 'You declined this request'
  return 'This meetup was canceled'
}

// L-12 My meetups (Upcoming / Past)
export default async function LocalMeetupsPage({ searchParams }: PageProps<'/local/meetups'>) {
  const session = await requireLocalGuide()
  const userId = session.user.id
  const tab = (await searchParams).tab === 'past' ? 'past' : 'upcoming'

  const meetups =
    tab === 'upcoming'
      ? await Promise.all([
          getMeetupList({
            userId,
            role: 'localGuide',
            statuses: ['SCHEDULED'],
            orderBy: { scheduledFor: 'asc' }
          }),
          getMeetupList({ userId, role: 'localGuide', statuses: ['IN_TALKS'] })
        ]).then(([scheduled, inTalks]) => [...scheduled, ...inTalks])
      : (
          await getMeetupList({
            userId,
            role: 'localGuide',
            statuses: ['COMPLETED', 'REFUSED', 'CANCELED']
          })
        ).sort((a, b) => meetupDate(b).getTime() - meetupDate(a).getTime())

  // "Review given" / "Review received" chips on past meetups.
  const reviewFlags =
    tab === 'past'
      ? await getMeetupReviewFlags(
          userId,
          meetups.map((meetup) => meetup.id)
        )
      : { given: new Set<string>(), received: new Set<string>() }

  return (
    <div className="grid gap-3">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Meetups</h1>
        <SwitchModeButton to="traveler" />
      </header>

      <MeetupTabs basePath="/local/meetups" current={tab} />

      {meetups.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {tab === 'upcoming' ? 'No upcoming meetups.' : 'No past meetups yet.'}
        </p>
      ) : (
        <ul className="grid gap-3">
          {meetups.map((meetup) => {
            const travelerName = getDisplayName(meetup.traveler)
            return (
              <li key={meetup.id}>
                <MeetupCard
                  href={`/local/meetups/${meetup.id}`}
                  name={travelerName}
                  photoUrl={meetup.traveler.profile?.photoUrl ?? null}
                  character={getAvatarCode(meetup.traveler.id, meetup.traveler.profile?.avatarCode)}
                  city={formatTravelerOrigin(meetup.traveler)}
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
                          {pastNote(meetup, travelerName)}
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
            )
          })}
        </ul>
      )}
    </div>
  )
}
