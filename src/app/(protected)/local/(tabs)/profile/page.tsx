import type { Metadata } from 'next'

import { MyProfile } from '@/components/profile/my-profile'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'My profile · Local Buddies' }

// L-17 My profile, L-17c Edit home area
export default async function LocalMyProfilePage() {
  const session = await requireLocalGuide()

  return <MyProfile userId={session.user.id} localGuideStatus={session.user.localGuideStatus} />
}
