import type { Metadata } from 'next'

import { MyProfile } from '@/components/profile/my-profile'
import { ProfileReviewsCard } from '@/components/reviews/profile-reviews-card'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'My profile · Local Buddies' }

// L-17 My profile, L-17c Edit home area
export default async function LocalMyProfilePage() {
  const session = await requireLocalGuide()

  return (
    <>
      <ProfileReviewsCard userId={session.user.id} mode="local" />
      <MyProfile userId={session.user.id} localGuideStatus={session.user.localGuideStatus} />
    </>
  )
}
