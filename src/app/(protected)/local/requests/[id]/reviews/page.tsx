import type { Metadata } from 'next'

import { NowUpdating } from '@/components/layout/now-updating'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Reviews · Local Buddies' }

// L-07a Traveler reviews. Reviews aren't saved yet.
export default async function TravelerReviewsPage({
  params
}: PageProps<'/local/requests/[id]/reviews'>) {
  await requireLocalGuide()
  const { id } = await params

  return <NowUpdating title="Reviews" backHref={`/local/requests/${id}`} />
}
