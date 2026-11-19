import type { Metadata } from 'next'

import { MyReviews } from '@/components/reviews/my-reviews'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Reviews · Local Buddies' }

// Reviews received (same reviews as /local/reviews)
export default async function TravelerReviewsPage() {
  const session = await requireSession()

  return <MyReviews userId={session.user.id} />
}
