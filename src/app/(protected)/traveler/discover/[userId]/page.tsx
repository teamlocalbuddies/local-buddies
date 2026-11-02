import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Local profile · Local Buddies' }

// T-13 Local profile, T-14 Request sent
export default async function LocalProfilePage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Local profile</h1>
}
