import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { FlowScreen } from '@/components/layout/flow-screen'
import { ReviewsList } from '@/components/reviews/reviews-list'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { getReviewsReceived, getReviewStats } from '@/lib/reviews'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Reviews · Local Buddies' }

// Every review a local guide received.
export default async function LocalGuideReviewsPage({
  params
}: PageProps<'/traveler/discover/[userId]/reviews'>) {
  await requireSession()
  const { userId } = await params

  // Same rule as the profile page: only approved, active local guides.
  const localGuide = await prisma.user.findFirst({
    where: { id: userId, localGuideStatus: 'APPROVED', status: 'ACTIVE' },
    select: { name: true, profile: { select: { displayName: true } } }
  })
  if (!localGuide) notFound()

  const name = getDisplayName(localGuide)
  const [stats, reviews] = await Promise.all([getReviewStats(userId), getReviewsReceived(userId)])

  return (
    <FlowScreen
      title={`Reviews of ${name}`}
      titleClassName="text-lg font-semibold"
      backHref={`/traveler/discover/${userId}`}
    >
      <div className="mx-auto grid w-full max-w-2xl content-start px-4 pt-4 pb-6">
        <ReviewsList stats={stats} reviews={reviews} emptyText={`${name} has no reviews yet.`} />
      </div>
    </FlowScreen>
  )
}
