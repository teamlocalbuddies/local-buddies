import type { Metadata } from 'next'

import { MeetupList } from '@/components/meetups/meetup-list'
import { getMeetupList } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

// L-12 My meetups, L-18 My meetups · Past
export default async function LocalMeetupsPage() {
  const session = await requireLocalGuide()
  const userId = session.user.id

  const [inTalks, scheduled, completed] = await Promise.all([
    getMeetupList({ userId, role: 'localGuide', statuses: ['IN_TALKS'] }),
    getMeetupList({
      userId,
      role: 'localGuide',
      statuses: ['SCHEDULED'],
      orderBy: { scheduledFor: 'asc' }
    }),
    getMeetupList({
      userId,
      role: 'localGuide',
      statuses: ['COMPLETED'],
      orderBy: { scheduledFor: 'desc' }
    })
  ])

  const sections = [
    { title: 'Agreeing on a time', meetups: inTalks, emptyText: 'Nothing to schedule.' },
    { title: 'Scheduled', meetups: scheduled, emptyText: 'No scheduled meetups.' },
    { title: 'Completed', meetups: completed, emptyText: 'No completed meetups yet.' }
  ]

  return (
    <>
      <h1 className="text-2xl font-bold">My meetups</h1>
      {sections.map((section) => (
        <section key={section.title} className="grid gap-3">
          <h2 className="text-xl font-bold">{section.title}</h2>
          <MeetupList
            meetups={section.meetups}
            viewerRole="localGuide"
            hrefBase="/local/meetups"
            emptyText={section.emptyText}
          />
        </section>
      ))}
    </>
  )
}
