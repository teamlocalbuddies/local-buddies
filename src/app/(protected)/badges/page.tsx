import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Badges · Local Buddies' }

// C-06 Badges
export default async function BadgesPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Badges</h1>
}
