import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Discover · Local Buddies' }

// T-11 Discover (list), T-12 Discover (map, ?view=map)
export default async function DiscoverPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Discover</h1>
}
