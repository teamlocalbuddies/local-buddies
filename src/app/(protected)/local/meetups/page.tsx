import type { Metadata } from 'next'

import { MeetupList } from '@/components/meetups/meetup-list'
import { getMeetupList } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

// L-12 My meetups, L-18 My meetups · Past
export default async function LocalMeetupsPage() {
  const session = await requireLocalGuide()
  const userId = session.user.id

  const [upcoming, completed] = await Promise.all([
    getMeetupList({ userId, role: 'localGuide', statuses: ['ACCEPTED'] }),
    getMeetupList({ userId, role: 'localGuide', statuses: ['COMPLETED'], newestFirst: true })
  ])

  return (
    <>
      <h1 className="text-2xl font-bold">My meetups</h1>
      <section className="grid gap-3">
        <h2 className="text-xl font-bold">Upcoming</h2>
        <MeetupList
          meetups={upcoming}
          viewerRole="localGuide"
          hrefBase="/local/meetups"
          emptyText="No upcoming meetups."
        />
      </section>
      <section className="grid gap-3">
        <h2 className="text-xl font-bold">Completed</h2>
        <MeetupList
          meetups={completed}
          viewerRole="localGuide"
          hrefBase="/local/meetups"
          emptyText="No completed meetups yet."
        />
      </section>
    </>
  )
}
