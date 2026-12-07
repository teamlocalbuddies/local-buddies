'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { z } from 'zod'

import { getHomePath, getMode, needsLocation } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { saveProfileFromForm } from '@/lib/profile'
import { deletePhoto, prepareAvatar, type AvatarFields } from '@/lib/profile-photo'
import { requireSession } from '@/lib/session'
import { homeAreaSchema, type HomeAreaInput, type ProfileInput } from '@/lib/validations/profile'

export type ProfileFormState = {
  fieldErrors?: Partial<Record<keyof ProfileInput, string[]>>
  // Onboarding only: the photo or character couldn't be saved.
  avatarError?: string
  // What the user typed, so the form keeps it after an error (React resets forms after submit).
  values?: {
    displayName: string
    nationalityCode: string
    nativeLanguageCodes: string[]
    learningLanguageCodes: string[]
    interestCodes: string[]
    bio: string
    locationId: string
    dateOfBirth: string
  }
}

/** C-08 Edit profile: updates the logged-in user's profile, then goes back to My profile. */
export async function saveProfileAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const error = await saveProfile(formData)
  if (error) return error

  const profilePath = (await getMode()) === 'local' ? '/local/profile' : '/traveler/profile'
  revalidatePath(profilePath)
  redirect(`${profilePath}?saved=1`)
}

export type HomeAreaFormState = {
  fieldErrors?: Partial<Record<keyof HomeAreaInput, string[]>>
}

/**
 * L-17c Edit home area (/profile/area): changes where the user is based. Local guides go back to
 * My profile; users who are still applying go back to /onboarding/verify-id to send their ID.
 */
export async function saveHomeAreaAction(
  _prev: HomeAreaFormState,
  formData: FormData
): Promise<HomeAreaFormState> {
  const session = await requireSession()

  const parsed = homeAreaSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }

  const location = await prisma.location.findUnique({
    where: { id: parsed.data.locationId },
    select: { id: true }
  })
  if (!location) return { fieldErrors: { locationId: ['Choose your city'] } }

  // updateMany: no error if the user has no profile yet (the page sends them to set one up).
  const { count } = await prisma.userProfile.updateMany({
    where: { userId: session.user.id },
    data: { locationId: location.id }
  })
  if (count === 0) redirect(await getHomePath(session.user.id))

  if (session.user.localGuideStatus !== 'APPROVED') redirect('/onboarding/verify-id')
  revalidatePath('/local/profile')
  redirect('/local/profile?saved=1')
}

/**
 * Onboarding (/onboarding/traveler-profile, /onboarding/local-profile), Preview's "Save": creates
 * the profile with its avatar (a photo, uploaded to Vercel Blob only now, or a character), then
 * continues to the mode's home. Locals who aren't approved yet go on to ID verification from there.
 */
export async function completeProfileSetupAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const session = await requireSession()

  const existing = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: { photoUrl: true }
  })
  const avatar = await prepareAvatar(session.user.id, formData)
  if ('error' in avatar) return { avatarError: avatar.error }

  const error = await saveProfile(formData, avatar.fields)
  if (error) {
    if (avatar.fields.photoUrl) await deletePhoto(avatar.fields.photoUrl)
    return error
  }
  if (existing?.photoUrl) await deletePhoto(existing.photoUrl)

  // Users setting up Local mode continue to /onboarding/verify-id from there (requireLocalGuide()):
  // sending their ID is what makes the local guide application PENDING.
  redirect(await getHomePath(session.user.id))
}

// Shared by both actions: saves the logged-in user's own profile.
async function saveProfile(
  formData: FormData,
  avatar?: AvatarFields
): Promise<ProfileFormState | null> {
  const session = await requireSession()

  // Location: required for (future) local guides and users setting up local mode (travelers find
  // guides by location). Travelers can't set one.
  return saveProfileFromForm({
    userId: session.user.id,
    formData,
    location: (await needsLocation(session.user.localGuideStatus)) ? 'required' : 'ignored',
    avatar
  })
}
