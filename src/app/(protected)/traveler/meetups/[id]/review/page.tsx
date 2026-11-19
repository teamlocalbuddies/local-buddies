import type { Metadata } from 'next'

import { NowUpdating } from '@/components/layout/now-updating'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Write a review · Local Buddies' }

// T-19 Write review. Reviews aren't saved yet.
export default async function TravelerWriteReviewPage({
  params
}: PageProps<'/traveler/meetups/[id]/review'>) {
  await requireSession()
  const { id } = await params

  return <NowUpdating title="Write a review" backHref={`/traveler/meetups/${id}`} />
}
