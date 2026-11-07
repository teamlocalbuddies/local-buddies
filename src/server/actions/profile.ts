'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { getHomePath, needsLocation } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'
import { profileSchema, type ProfileInput } from '@/lib/validations/profile'

export type ProfileFormState = {
  fieldErrors?: Partial<Record<keyof ProfileInput, string[]>>
  // What the user typed, so the form keeps it after an error (React resets forms after submit).
  values?: {
    displayName: string
    nationalityCode: string
    nativeLanguageCodes: string[]
    learningLanguageCodes: string[]
    bio: string
    locationId: string
    dateOfBirth: string
  }
  saved?: boolean
}

/** "My profile" pages: creates or updates the logged-in user's profile and stays on the page. */
export async function saveProfileAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const error = await saveProfile(formData)
  if (error) return error

  revalidatePath('/traveler/profile')
  revalidatePath('/local/profile')
  return { saved: true }
}

/**
 * Onboarding (/onboarding/traveler-profile, /onboarding/local-profile): creates the profile, then
 * continues to the mode's home. Locals who aren't approved yet go on to ID verification from there.
 */
export async function completeProfileSetupAction(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const error = await saveProfile(formData)
  if (error) return error

  const session = await requireSession()
  redirect(await getHomePath(session.user.id))
}

// Shared by both actions. Returns the form state to show when something is wrong, or null
// when the profile was saved.
async function saveProfile(formData: FormData): Promise<ProfileFormState | null> {
  const session = await requireSession()
  const userId = session.user.id

  // Object.fromEntries() keeps only one value per name, so read the checkbox lists with getAll().
  const values = {
    displayName: String(formData.get('displayName') ?? ''),
    nationalityCode: String(formData.get('nationalityCode') ?? ''),
    nativeLanguageCodes: formData.getAll('nativeLanguageCodes').map(String),
    learningLanguageCodes: formData.getAll('learningLanguageCodes').map(String),
    bio: String(formData.get('bio') ?? ''),
    locationId: String(formData.get('locationId') ?? ''),
    dateOfBirth: String(formData.get('dateOfBirth') ?? '')
  }
  const parsed = profileSchema.safeParse({
    ...values,
    locationId: values.locationId || undefined,
    dateOfBirth: values.dateOfBirth || undefined
  })
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }
  const { dateOfBirth, locationId, ...fields } = parsed.data

  // Location: required for local guides and for users setting up local mode (travelers find
  // guides by location). Otherwise we ignore any locationId sent by the browser.
  let profile: typeof fields & { locationId?: string } = fields
  if (await needsLocation(session.user.isLocalGuide)) {
    const location = locationId
      ? await prisma.location.findUnique({ where: { id: locationId }, select: { id: true } })
      : null
    if (!location) {
      return { fieldErrors: { locationId: ['Choose where you are based'] }, values }
    }
    profile = { ...fields, locationId: location.id }
  }

  const existing = await prisma.userProfile.findUnique({
    where: { userId },
    select: { id: true }
  })

  if (existing) {
    await prisma.userProfile.update({ where: { userId }, data: profile })
  } else {
    // Creating a profile also needs a date of birth (the form shows that field in this case).
    if (!dateOfBirth || dateOfBirth >= new Date()) {
      return { fieldErrors: { dateOfBirth: ['Enter your date of birth'] }, values }
    }
    await prisma.userProfile.create({ data: { ...profile, dateOfBirth, userId } })
  }

  return null
}
