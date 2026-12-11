import 'server-only'
import { z } from 'zod'

import { isOldEnough, MIN_AGE } from '@/lib/age'
import { prisma } from '@/lib/prisma'
import type { AvatarFields } from '@/lib/profile-photo'
import {
  deleteSpecialtyEmbeddings,
  embedSpecialtyAfterResponse,
  needsSpecialtyEmbedding,
  savedSpecialtySelect,
  specialtyChanged
} from '@/lib/specialty-embeddings'
import { profileSchema, specialtySchema } from '@/lib/validations/profile'
import type { ProfileFormState } from '@/server/actions/profile'

type SaveProfileOptions = {
  // Whose profile to create or update. Always take it from the session, never from the form.
  userId: string
  formData: FormData
  // 'required': (future) local guides must choose a location and write their specialty. 'ignored':
  // travelers can't set them, so any locationId or specialty sent by the browser is dropped.
  localFields: 'required' | 'ignored'
  // Onboarding saves the avatar together with the profile.
  avatar?: AvatarFields
}

/**
 * Validates the profile form (ProfileForm) and creates or updates the profile. Used by the
 * "My profile" pages and onboarding. Returns the form state to show when
 * something is wrong, or null when the profile was saved.
 */
export async function saveProfileFromForm({
  userId,
  formData,
  localFields,
  avatar
}: SaveProfileOptions): Promise<ProfileFormState | null> {
  // Object.fromEntries() keeps only one value per name, so read the checkbox lists with getAll().
  const values = {
    name: String(formData.get('name') ?? ''),
    nationalityCode: String(formData.get('nationalityCode') ?? ''),
    nativeLanguageCodes: formData.getAll('nativeLanguageCodes').map(String),
    learningLanguageCodes: formData.getAll('learningLanguageCodes').map(String),
    interestCodes: formData.getAll('interestCodes').map(String),
    bio: String(formData.get('bio') ?? ''),
    locationId: String(formData.get('locationId') ?? ''),
    specialty: String(formData.get('specialty') ?? ''),
    dateOfBirth: String(formData.get('dateOfBirth') ?? '')
  }
  const parsed = profileSchema.safeParse({
    ...values,
    name: formData.has('name') ? values.name : undefined,
    locationId: values.locationId || undefined,
    dateOfBirth: values.dateOfBirth || undefined
  })
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }
  const { name, dateOfBirth, locationId, ...fields } = parsed.data

  if (dateOfBirth && !isOldEnough(dateOfBirth.toISOString().slice(0, 10))) {
    return { fieldErrors: { dateOfBirth: [`You must be ${MIN_AGE} or older`] }, values }
  }

  let profile: typeof fields &
    Partial<AvatarFields> & { locationId?: string; specialty?: string; dateOfBirth?: Date } = {
    ...fields,
    ...avatar
  }
  // The date of birth is only sent when the form shows it (new profile).
  if (dateOfBirth) profile = { ...profile, dateOfBirth }

  if (localFields === 'required') {
    const specialty = specialtySchema.safeParse(values.specialty)
    if (!specialty.success) {
      return { fieldErrors: { specialty: [specialty.error.issues[0].message] }, values }
    }
    profile = { ...profile, specialty: specialty.data }

    const found = locationId
      ? await prisma.location.findUnique({ where: { id: locationId }, select: { id: true } })
      : null
    if (!found) {
      return { fieldErrors: { locationId: ['Choose where you are based'] }, values }
    }
    profile = { ...profile, locationId: found.id }
  }

  const existing = await prisma.userProfile.findUnique({
    where: { userId },
    select: savedSpecialtySelect
  })
  const { specialty } = profile

  if (existing) {
    const changed = specialty !== undefined && specialtyChanged(existing, specialty)
    await prisma.$transaction([
      prisma.userProfile.update({ where: { userId }, data: profile }),
      ...(changed ? [deleteSpecialtyEmbeddings(existing.id)] : [])
    ])
    if (specialty !== undefined && needsSpecialtyEmbedding(existing, specialty)) {
      embedSpecialtyAfterResponse(existing.id, specialty, userId)
    }
  } else {
    // Creating a profile also needs a date of birth (the form shows that field in this case).
    if (!dateOfBirth) {
      return { fieldErrors: { dateOfBirth: ['Enter your date of birth'] }, values }
    }
    const created = await prisma.userProfile.create({
      data: { ...profile, dateOfBirth, userId },
      select: { id: true }
    })
    if (specialty !== undefined) embedSpecialtyAfterResponse(created.id, specialty, userId)
  }

  if (name) await prisma.user.update({ where: { id: userId }, data: { name } })

  return null
}
