import type { Metadata } from 'next'

import { MeetupList } from '@/components/meetups/meetup-list'
import { getMeetupList } from '@/lib/meetups'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

// T-17 My meetups, T-24 My meetups · Past
export default async function TravelerMeetupsPage() {
  const session = await requireSession()
  const userId = session.user.id

  const [pending, expired, upcoming, completed, declined] = await Promise.all([
    getMeetupList({ userId, role: 'traveler', statuses: ['PENDING'], scheduled: 'upcoming' }),
    // Requests the local guide didn't answer before their date (see isExpiredRequest).
    getMeetupList({
      userId,
      role: 'traveler',
      statuses: ['PENDING'],
      scheduled: 'past',
      newestFirst: true
    }),
    getMeetupList({ userId, role: 'traveler', statuses: ['ACCEPTED'] }),
    getMeetupList({ userId, role: 'traveler', statuses: ['COMPLETED'], newestFirst: true }),
    getMeetupList({
      userId,
      role: 'traveler',
      statuses: ['REFUSED', 'CANCELED'],
      newestFirst: true
    })
  ])

  const sections = [
    { title: 'Waiting for an answer', meetups: pending, emptyText: 'No pending requests.' },
    { title: 'Upcoming', meetups: upcoming, emptyText: 'No upcoming meetups.' },
    { title: 'Completed', meetups: completed, emptyText: 'No completed meetups yet.' },
    { title: 'Declined or canceled', meetups: declined, emptyText: 'Nothing here.' },
    { title: 'Expired requests', meetups: expired, emptyText: 'No expired requests.' }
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
