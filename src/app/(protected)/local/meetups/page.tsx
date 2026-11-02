import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My meetups · Local Buddies' }

// L-12 My meetups, L-18 My meetups · Past
export default async function LocalMeetupsPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">My meetups</h1>
}
