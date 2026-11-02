import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'ID review · Local Buddies' }

// A-02 ID review detail
export default async function IdReviewDetailPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">ID review</h1>
}
