import { z } from 'zod'
import {
  CHARACTER_CODES,
  IMAGE_MIME_TYPES,
  INTEREST_CODES,
  MAX_IMAGE_BYTES
} from '@/lib/constants/profile-options'

// UI-only inputs. Persisted profile fields use Gui's profileSchema unchanged.
export const imageFileSchema = z
  .file()
  .mime([...IMAGE_MIME_TYPES])
  .max(MAX_IMAGE_BYTES)
export const avatarSchema = z.object({ character: z.enum(CHARACTER_CODES) })
export const interestsSchema = z.object({
  interestCodes: z.array(z.enum(INTEREST_CODES)).min(3, 'Choose at least 3 interests.')
})
export const birthDateSchema = z.iso
  .date()
  .refine(
    (value) => new Date(`${value}T00:00:00Z`) < new Date(),
    'Enter a date of birth in the past.'
  )
