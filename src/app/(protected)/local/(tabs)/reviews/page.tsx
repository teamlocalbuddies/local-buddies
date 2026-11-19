import type { Metadata } from 'next'

import { MyReviews } from '@/components/reviews/my-reviews'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Reviews · Local Buddies' }

// L-15 Reviews received
export default async function ReviewsPage() {
  const session = await requireLocalGuide()

  return <MyReviews userId={session.user.id} />
}
