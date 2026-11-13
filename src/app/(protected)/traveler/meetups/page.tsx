import type { Metadata } from 'next'

import { MeetupList } from '@/components/meetups/meetup-list'
import { getMeetupList, isExpiredRequest } from '@/lib/meetups'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

// T-17 My meetups, T-24 My meetups · Past
export default async function TravelerMeetupsPage() {
  const session = await requireSession()
  const userId = session.user.id

  const [requests, inTalks, scheduled, completed, declined] = await Promise.all([
    getMeetupList({ userId, role: 'traveler', statuses: ['PENDING'] }),
    getMeetupList({ userId, role: 'traveler', statuses: ['IN_TALKS'] }),
    getMeetupList({
      userId,
      role: 'traveler',
      statuses: ['SCHEDULED'],
      orderBy: { scheduledFor: 'asc' }
    }),
    getMeetupList({
      userId,
      role: 'traveler',
      statuses: ['COMPLETED'],
      orderBy: { scheduledFor: 'desc' }
    }),
    getMeetupList({ userId, role: 'traveler', statuses: ['REFUSED', 'CANCELED'] })
  ])

  const sections = [
    {
      title: 'Waiting for an answer',
      meetups: requests.filter((meetup) => !isExpiredRequest(meetup)),
      emptyText: 'No pending requests.'
    },
    { title: 'Agreeing on a time', meetups: inTalks, emptyText: 'Nothing to schedule.' },
    { title: 'Scheduled', meetups: scheduled, emptyText: 'No scheduled meetups.' },
    { title: 'Completed', meetups: completed, emptyText: 'No completed meetups yet.' },
    { title: 'Declined or canceled', meetups: declined, emptyText: 'Nothing here.' },
    {
      // Requests the local guide didn't answer before the traveler's last available day.
      title: 'Expired requests',
      meetups: requests.filter(isExpiredRequest),
      emptyText: 'No expired requests.'
    }
  ]

  return (
    <>
      <h1 className="text-2xl font-bold">My meetups</h1>
      {sections.map((section) => (
        <section key={section.title} className="grid gap-3">
          <h2 className="text-xl font-bold">{section.title}</h2>
          <MeetupList
            meetups={section.meetups}
            viewerRole="traveler"
            hrefBase="/traveler/meetups"
            emptyText={section.emptyText}
          />
        </section>
      ))}
    </>
  )
}
