import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FlowScreen } from '@/components/layout/flow-screen'
import { ProfilePhotoForm } from '@/components/profile/profile-photo-form'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getHomePath } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Edit avatar · Local Buddies' }

// C-07 Edit avatar: upload a photo (Vercel Blob, URL in UserProfile.photoUrl) or pick a character
// (UserProfile.avatarCode). Reached from Edit profile (/profile/edit).
export default async function EditAvatarPage() {
  const session = await requireSession()
  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: { photoUrl: true, avatarCode: true }
  })
  // The photo is saved on the profile, so users set up their profile first.
  if (!profile) redirect(await getHomePath(session.user.id))

  return (
    <FlowScreen title="Edit avatar" titleClassName="text-lg font-semibold" backHref="/profile/edit">
      <ProfilePhotoForm
        photoUrl={profile.photoUrl}
        character={getAvatarCode(session.user.id, profile.avatarCode)}
      />
    </FlowScreen>
  )
}
