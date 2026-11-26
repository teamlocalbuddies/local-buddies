import type { Metadata } from 'next'

import { ProfileOverview } from '@/components/profile/profile-overview'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'My profile · Local Buddies' }

// L-17 My profile, L-17d Saved
export default async function LocalMyProfilePage({ searchParams }: PageProps<'/local/profile'>) {
  const session = await requireLocalGuide()
  const { saved } = await searchParams

  return <ProfileOverview userId={session.user.id} mode="local" saved={saved === '1'} />
}
