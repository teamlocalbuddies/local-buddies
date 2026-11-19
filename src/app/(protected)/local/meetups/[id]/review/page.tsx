import type { Metadata } from 'next'

import { WriteReviewScreen } from '@/components/reviews/write-review-screen'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Write a review · Local Buddies' }

// L-19 Write a review
export default async function WriteReviewPage({ params }: PageProps<'/local/meetups/[id]/review'>) {
  const session = await requireLocalGuide()
  const { id } = await params

  return <WriteReviewScreen meetupId={id} viewerId={session.user.id} viewerRole="localGuide" />
}
