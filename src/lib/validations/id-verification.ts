import { z } from 'zod'

import { COUNTRY_CODES } from '@/lib/constants/countries'
import { birthDateSchema } from '@/lib/validations/onboarding'

export const LEGAL_NAME_MAX_LENGTH = 100
export const ID_FIELD_MAX_LENGTH = 50

// ID form on /verify-id (submitIdVerificationAction).
export const idVerificationSchema = z.object({
  legalName: z
    .string()
    .trim()
    .min(1, 'Enter your legal name')
    .max(LEGAL_NAME_MAX_LENGTH, `Use up to ${LEGAL_NAME_MAX_LENGTH} characters`),
  // "YYYY-MM-DD" from the DatePicker.
  dateOfBirth: birthDateSchema,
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
