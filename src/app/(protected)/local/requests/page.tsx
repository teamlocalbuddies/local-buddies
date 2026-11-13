import type { Metadata } from 'next'

import { MeetupList } from '@/components/meetups/meetup-list'
import { getMeetupList, isExpiredRequest } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Requests · Local Buddies' }

// L-06 Requests: pending meetup requests this local guide received. Expired ones (the traveler's
// last available day has passed) are hidden because they can't be accepted.
export default async function RequestsPage() {
  const session = await requireLocalGuide()

  const requests = (
    await getMeetupList({ userId: session.user.id, role: 'localGuide', statuses: ['PENDING'] })
  ).filter((request) => !isExpiredRequest(request))

  return (
    <>
      <h1 className="text-2xl font-bold">Requests</h1>
      <MeetupList
        meetups={requests}
        viewerRole="localGuide"
        hrefBase="/local/requests"
        emptyText="No requests yet."
      />
    </>
  )
}
