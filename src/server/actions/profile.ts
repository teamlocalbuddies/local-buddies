'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { z } from 'zod'

import { getHomePath, getMode, hasProfile, needsLocation } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { saveProfileFromForm } from '@/lib/profile'
import { deletePhoto, prepareAvatar, type AvatarFields } from '@/lib/profile-photo'
import { requireSession } from '@/lib/session'
import {
  deleteSpecialtyEmbeddings,
  embedSpecialtyAfterResponse,
  needsSpecialtyEmbedding,
  savedSpecialtySelect,
  specialtyChanged
} from '@/lib/specialty-embeddings'
import {
  homeAreaSchema,
  specialtyFormSchema,
  type HomeAreaInput,
  type ProfileInput,
  type SpecialtyInput
} from '@/lib/validations/profile'

export type ProfileFormState = {
  fieldErrors?: Partial<Record<keyof ProfileInput | 'specialty', string[]>>
  // Onboarding only: the photo or character couldn't be saved.
  avatarError?: string
  // What the user typed, so the form keeps it after an error (React resets forms after submit).
  values?: {
    name: string
    nationalityCode: string
    nativeLanguageCodes: string[]
    learningLanguageCodes: string[]
    interestCodes: string[]
    bio: string
    locationId: string
    specialty: string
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
 * My profile; users who are still applying go back to /verify-id to send their ID.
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

  if (session.user.localGuideStatus !== 'APPROVED') redirect('/verify-id')
  revalidatePath('/local/profile')
  redirect('/local/profile?saved=1')
}

export type SpecialtyFormState = {
  fieldErrors?: Partial<Record<keyof SpecialtyInput, string[]>>
}

export async function saveSpecialtyAction(
  _prev: SpecialtyFormState,
  formData: FormData
): Promise<SpecialtyFormState> {
  const session = await requireSession()

  const parsed = specialtyFormSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors }
  }
  const { specialty } = parsed.data

  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    select: savedSpecialtySelect
  })
  if (!profile) redirect(await getHomePath(session.user.id))

  await prisma.$transaction([
    prisma.userProfile.update({ where: { id: profile.id }, data: { specialty } }),
    ...(specialtyChanged(profile, specialty) ? [deleteSpecialtyEmbeddings(profile.id)] : [])
  ])
  if (needsSpecialtyEmbedding(profile, specialty)) {
    embedSpecialtyAfterResponse(profile.id, specialty, session.user.id)
  }

  if (session.user.localGuideStatus !== 'APPROVED') redirect('/verify-id')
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

  if (await hasProfile(session.user.id)) redirect(await getHomePath(session.user.id))

  const avatar = await prepareAvatar(session.user.id, formData)
  if ('error' in avatar) return { avatarError: avatar.error }

  const error = await saveProfile(formData, avatar.fields)
  if (error) {
    if (avatar.fields.photoUrl) await deletePhoto(avatar.fields.photoUrl)
    return error
  }

  // Users setting up Local mode continue to /verify-id from there (requireLocalGuide()):
  // sending their ID is what makes the local guide application PENDING.
  redirect(await getHomePath(session.user.id))
}

// Shared by both actions: saves the logged-in user's own profile.
async function saveProfile(
  formData: FormData,
  avatar?: AvatarFields
): Promise<ProfileFormState | null> {
  const session = await requireSession()

  // Location and specialty: required for (future) local guides and users setting up local mode
  // (travelers find guides by them). Travelers can't set them.
  return saveProfileFromForm({
    userId: session.user.id,
    formData,
    localFields: (await needsLocation(session.user.localGuideStatus)) ? 'required' : 'ignored',
    avatar
  })
}
