import type { Metadata } from 'next'

import { ProfileOverview } from '@/components/profile/profile-overview'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My profile · Local Buddies' }

// T-24 My profile, T-24c Saved
export default async function TravelerMyProfilePage({
  searchParams
}: PageProps<'/traveler/profile'>) {
  const session = await requireSession()
  const { saved } = await searchParams

  return <ProfileOverview userId={session.user.id} mode="traveler" saved={saved === '1'} />
}
