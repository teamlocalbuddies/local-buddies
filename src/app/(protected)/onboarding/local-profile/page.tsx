import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Local profile · Local Buddies' }

// L-02 Local profile, L-03 Home area, L-04 Interests, L-05 Almost live
export default async function LocalProfileSetupPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Local profile</h1>
}
