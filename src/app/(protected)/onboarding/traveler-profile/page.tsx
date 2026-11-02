import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Traveler profile · Local Buddies' }

// T-05 Basic profile, T-06 Interests
export default async function TravelerProfileSetupPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Traveler profile</h1>
}
