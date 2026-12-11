import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BadgeList } from '@/components/badges/badge-list'
import { FlowScreen } from '@/components/layout/flow-screen'
import { getBadgeProgress } from '@/lib/badges'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Badges · Local Buddies' }

export default async function LocalGuideBadgesPage({
  params
}: PageProps<'/traveler/discover/[userId]/badges'>) {
  const session = await requireSession()
  const { userId } = await params

  const localGuide = await prisma.user.findFirst({
    where: {
      id: userId,
      localGuideStatus: 'APPROVED',
      status: 'ACTIVE',
      NOT: { id: session.user.id }
    },
    select: { name: true, profile: { select: { displayName: true } } }
  })
  if (!localGuide) notFound()

  const badges = await getBadgeProgress(userId)

  return (
    <FlowScreen
      title={`Badges of ${getDisplayName(localGuide)}`}
      titleClassName="text-lg font-semibold"
      backHref={`/traveler/discover/${userId}`}
    >
      <div className="mx-auto w-full max-w-2xl px-4 pt-4 pb-6">
        <BadgeList badges={badges} />
      </div>
    </FlowScreen>
  )
}
