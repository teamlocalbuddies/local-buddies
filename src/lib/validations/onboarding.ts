import { z } from 'zod'
import { CHARACTER_CODES, IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/lib/constants/profile-options'

// UI-only inputs (photo and avatar aren't saved yet). Interests are saved with profileSchema.
export const imageFileSchema = z
  .file()
  .mime([...IMAGE_MIME_TYPES])
  .max(MAX_IMAGE_BYTES)
export const avatarSchema = z.object({ character: z.enum(CHARACTER_CODES) })
export const birthDateSchema = z.iso
  .date()
  .refine(
    (value) => new Date(`${value}T00:00:00Z`) < new Date(),
    'Enter a date of birth in the past.'
  )
