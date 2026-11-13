import { z } from 'zod'

import { COUNTRY_CODES } from '@/lib/constants/countries'

export const LEGAL_NAME_MAX_LENGTH = 100
export const ID_FIELD_MAX_LENGTH = 50

// ID form on /onboarding/verify-id (submitIdVerificationAction).
export const idVerificationSchema = z.object({
  legalName: z
    .string()
    .trim()
    .min(1, 'Enter your legal name')
    .max(LEGAL_NAME_MAX_LENGTH, `Use up to ${LEGAL_NAME_MAX_LENGTH} characters`),
  // "YYYY-MM-DD" from <input type="date">.
  dateOfBirth: z.iso
    .date('Enter your date of birth')
    .refine(
      (value) => new Date(`${value}T00:00:00Z`) < new Date(),
      'Enter a date of birth in the past'
    ),
  nationalityCode: z.enum(COUNTRY_CODES, 'Choose your nationality'),
  idType: z
    .string()
    .trim()
    .min(1, 'Enter the type of ID, e.g. Passport')
    .max(ID_FIELD_MAX_LENGTH, `Use up to ${ID_FIELD_MAX_LENGTH} characters`),
  idNumber: z
    .string()
    .trim()
    .min(1, 'Enter the ID number')
    .max(ID_FIELD_MAX_LENGTH, `Use up to ${ID_FIELD_MAX_LENGTH} characters`)
})

export type IdVerificationInput = z.infer<typeof idVerificationSchema>
