import type { Metadata } from 'next'

import { WriteReviewScreen } from '@/components/reviews/write-review-screen'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Write a review · Local Buddies' }

// T-19 Write a review
export default async function WriteReviewPage({
  params
}: PageProps<'/traveler/meetups/[id]/review'>) {
  const session = await requireSession()
  const { id } = await params

  return <WriteReviewScreen meetupId={id} viewerId={session.user.id} viewerRole="traveler" />
}
