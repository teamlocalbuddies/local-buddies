import { z } from 'zod'

import { COUNTRY_CODES } from '@/lib/constants/countries'
import { LANGUAGE_CODES } from '@/lib/constants/languages'
import { INTEREST_CODES, MIN_INTERESTS } from '@/lib/constants/profile-options'

export const NAME_MAX_LENGTH = 50
export const BIO_MAX_LENGTH = 400
export const SPECIALTY_MIN_LENGTH = 20
export const SPECIALTY_MAX_LENGTH = 400

export const specialtySchema = z
  .string()
  .trim()
  .min(1, 'Tell travelers what you can show them')
  .min(SPECIALTY_MIN_LENGTH, `Write at least ${SPECIALTY_MIN_LENGTH} characters`)
  .max(SPECIALTY_MAX_LENGTH, `Use up to ${SPECIALTY_MAX_LENGTH} characters`)

// Codes from INTERESTS, at least MIN_INTERESTS; duplicates are dropped. Also used on its own by
// the onboarding form's interests step.
export const interestCodesSchema = z
  .array(z.enum(INTEREST_CODES, 'Choose interests from the list'))
  .transform((codes) => [...new Set(codes)])
  .refine((codes) => codes.length >= MIN_INTERESTS, `Choose at least ${MIN_INTERESTS} interests`)

// "My profile" form (/traveler/profile and /local/profile).
export const profileSchema = z
  .object({
    // User.name. Only Edit profile sends it; onboarding keeps the name from sign up.
    name: z
      .string()
      .trim()
      .min(2, 'Display name must be at least 2 characters')
      .max(NAME_MAX_LENGTH, `Use up to ${NAME_MAX_LENGTH} characters`)
      .optional(),
    nationalityCode: z.enum(COUNTRY_CODES, 'Choose your nationality'),
    nativeLanguageCodes: z
      .array(z.enum(LANGUAGE_CODES))
      .min(1, 'Choose at least one native language'),
    learningLanguageCodes: z.array(z.enum(LANGUAGE_CODES)),
    interestCodes: interestCodesSchema,
    // Optional. An empty box is saved as null.
    bio: z
      .string()
      .trim()
      .max(BIO_MAX_LENGTH, `Use up to ${BIO_MAX_LENGTH} characters`)
      .transform((bio) => bio || null),
    // Only local guides can set it (checked in saveProfileAction, where it's also required).
    locationId: z.string().optional(),
    // Only sent when the user has no profile yet (the database needs it to create one).
    dateOfBirth: z.coerce.date('Enter your date of birth').optional()
  })
  .refine(
    (profile) =>
      !profile.learningLanguageCodes.some((code) => profile.nativeLanguageCodes.includes(code)),
    {
      path: ['learningLanguageCodes'],
      message: "A language can't be both native and learning"
    }
  )

export type ProfileInput = z.infer<typeof profileSchema>

// L-17c Edit home area.
export const homeAreaSchema = z.object({
  locationId: z.string().min(1, 'Choose your city')
})

export type HomeAreaInput = z.infer<typeof homeAreaSchema>

export const specialtyFormSchema = z.object({ specialty: specialtySchema })

export type SpecialtyInput = z.infer<typeof specialtyFormSchema>
