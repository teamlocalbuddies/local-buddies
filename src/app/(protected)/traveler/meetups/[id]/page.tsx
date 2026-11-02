import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Meetup · Local Buddies' }

// T-18 Meetup detail, T-19 Write review, T-24a–b Past meetup
export default async function TravelerMeetupDetailPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Meetup</h1>
}
