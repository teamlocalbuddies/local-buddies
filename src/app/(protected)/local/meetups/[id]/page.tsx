import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Meetup · Local Buddies' }

// L-13 Meetup detail, L-18a–b Past meetup
export default async function LocalMeetupDetailPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Meetup</h1>
}
