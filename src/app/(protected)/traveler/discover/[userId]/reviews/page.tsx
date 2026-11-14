import type { Metadata } from 'next'

import { NowUpdating } from '@/components/layout/now-updating'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Reviews · Local Buddies' }

export default async function LocalGuideReviewsPage({
  params
}: PageProps<'/traveler/discover/[userId]/reviews'>) {
  await requireSession()
  const { userId } = await params

  return <NowUpdating title="Reviews" backHref={`/traveler/discover/${userId}`} />
}
