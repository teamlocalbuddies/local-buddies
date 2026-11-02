import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

// T-17 My meetups, T-24 My meetups · Past
export default async function TravelerMeetupsPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">My meetups</h1>
}
