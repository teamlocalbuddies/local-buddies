'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { getHomePath, getMode, needsLocation } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { saveProfileFromForm } from '@/lib/profile'
import { requireSession } from '@/lib/session'
import type { ProfileInput } from '@/lib/validations/profile'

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

  // Finishing local onboarding is the local guide application: an admin reviews it at
  // /admin/id-reviews. Only users who never applied become PENDING (a rejected user stays
  // REJECTED until an admin changes it).
  const session = await requireSession()
  if ((await getMode()) === 'local' && session.user.localGuideStatus === 'NONE') {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { localGuideStatus: 'PENDING' }
    })
  }

  redirect(await getHomePath(session.user.id))
}

// Shared by both actions: saves the logged-in user's own profile.
async function saveProfile(formData: FormData): Promise<ProfileFormState | null> {
  const session = await requireSession()

  // Location: required for (future) local guides and users setting up local mode (travelers find
  // guides by location). Travelers can't set one.
  return saveProfileFromForm({
    userId: session.user.id,
    formData,
    location: (await needsLocation(session.user.localGuideStatus)) ? 'required' : 'ignored'
  })
}
