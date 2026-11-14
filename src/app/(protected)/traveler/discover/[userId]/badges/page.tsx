import type { Metadata } from 'next'

import { NowUpdating } from '@/components/layout/now-updating'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Badges · Local Buddies' }

export default async function LocalGuideBadgesPage({
  params
}: PageProps<'/traveler/discover/[userId]/badges'>) {
  await requireSession()
  const { userId } = await params

  return <NowUpdating title="Badges" backHref={`/traveler/discover/${userId}`} />
}
