import type { Metadata } from 'next'

import { LogoutButton } from '@/components/auth/logout-button'
import { MyProfile } from '@/components/profile/my-profile'
import { ProfileReviewsCard } from '@/components/reviews/profile-reviews-card'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My profile · Local Buddies' }

// T-24 My profile
export default async function TravelerMyProfilePage() {
  const session = await requireSession()

  return (
    <>
      <ProfileReviewsCard userId={session.user.id} mode="traveler" />
      <MyProfile userId={session.user.id} localGuideStatus={session.user.localGuideStatus} />
      <LogoutButton />
    </>
  )
}
