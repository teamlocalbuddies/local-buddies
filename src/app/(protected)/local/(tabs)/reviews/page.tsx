import type { Metadata } from 'next'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Reviews · Local Buddies' }

// L-15 Reviews received
export default async function ReviewsPage() {
  await requireLocalGuide()

  return <h1 className="text-2xl font-bold">Reviews</h1>
}
