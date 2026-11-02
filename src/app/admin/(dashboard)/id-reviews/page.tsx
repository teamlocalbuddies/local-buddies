import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'ID reviews · Local Buddies' }

// A-01 ID review queue
export default async function IdReviewQueuePage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">ID reviews</h1>
}
