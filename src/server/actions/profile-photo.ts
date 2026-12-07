'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { prisma } from '@/lib/prisma'
import { deletePhoto, prepareAvatar } from '@/lib/profile-photo'
import { requireSession } from '@/lib/session'

export type AvatarFormState = {
  error?: string
}

// Every screen that shows the user's avatar.
function revalidateAvatarPages() {
  revalidatePath('/profile/edit-avatar')
  revalidatePath('/profile/edit')
  revalidatePath('/traveler/profile')
  revalidatePath('/local/profile')
}

/**
 * /profile/edit-avatar: saves a new photo (uploaded to Vercel Blob) or a character on the
 * logged-in user's profile, then goes back to Edit profile. The other field becomes null, and the
 * previous photo is deleted.
 */
export async function saveAvatarAction(
  _prev: AvatarFormState,
  formData: FormData
): Promise<AvatarFormState> {
  const session = await requireSession()

  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: { photoUrl: true }
  })
  if (!profile) return { error: 'Set up your profile first.' }

  const avatar = await prepareAvatar(session.user.id, formData)
  if ('error' in avatar) return { error: avatar.error }

  await prisma.userProfile.update({ where: { userId: session.user.id }, data: avatar.fields })
  if (profile.photoUrl && profile.photoUrl !== avatar.fields.photoUrl) {
    await deletePhoto(profile.photoUrl)
  }

  revalidateAvatarPages()
  redirect('/profile/edit')
}
