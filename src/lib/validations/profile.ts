import { z } from 'zod'

import { COUNTRY_CODES } from '@/lib/constants/countries'
import { LANGUAGE_CODES } from '@/lib/constants/languages'

export const DISPLAY_NAME_MAX_LENGTH = 50
export const BIO_MAX_LENGTH = 500

// "My profile" form (/traveler/profile and /local/profile).
export const profileSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(1, 'Enter a display name')
      .max(DISPLAY_NAME_MAX_LENGTH, `Use up to ${DISPLAY_NAME_MAX_LENGTH} characters`),
    nationalityCode: z.enum(COUNTRY_CODES, 'Choose your nationality'),
    nativeLanguageCodes: z
      .array(z.enum(LANGUAGE_CODES))
      .min(1, 'Choose at least one native language'),
    learningLanguageCodes: z.array(z.enum(LANGUAGE_CODES)),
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
