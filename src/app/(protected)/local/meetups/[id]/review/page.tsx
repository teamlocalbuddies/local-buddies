import type { Metadata } from 'next'

import { NowUpdating } from '@/components/layout/now-updating'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Write a review · Local Buddies' }

// L-19 Write review. Reviews aren't saved yet.
export default async function LocalWriteReviewPage({
  params
}: PageProps<'/local/meetups/[id]/review'>) {
  await requireLocalGuide()
  const { id } = await params

  return <NowUpdating title="Write a review" backHref={`/local/meetups/${id}`} />
}
