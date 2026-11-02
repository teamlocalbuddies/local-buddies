import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My profile · Local Buddies' }

// T-23 My profile
export default async function TravelerMyProfilePage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">My profile</h1>
}
