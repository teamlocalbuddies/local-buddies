import type { Metadata } from 'next'

import { BadgeList } from '@/components/badges/badge-list'
import { FlowScreen } from '@/components/layout/flow-screen'
import { getBadgeProgress } from '@/lib/badges'
import { getMode, MODE_PROFILE_PATHS } from '@/lib/mode'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Badges · Local Buddies' }

// C-06 Badges
export default async function BadgesPage() {
  const session = await requireSession()
  const [badges, mode] = await Promise.all([getBadgeProgress(session.user.id), getMode()])
  const profileMode =
    mode === 'local' && session.user.localGuideStatus === 'APPROVED' ? 'local' : 'traveler'

  return (
    <FlowScreen
      title="Badges"
      titleClassName="text-lg font-semibold"
      backHref={MODE_PROFILE_PATHS[profileMode]}
    >
      <div className="mx-auto w-full max-w-2xl px-4 pt-4 pb-6">
        <BadgeList badges={badges} />
      </div>
    </FlowScreen>
  )
}
