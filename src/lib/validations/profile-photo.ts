import { z } from 'zod'

import { AVATAR_CODES } from '@/lib/constants/avatars'
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from '@/lib/constants/profile-options'

// The photo the user uploads (onboarding "Choose your avatar" and /profile/edit-avatar).
// The server also checks the file's first bytes (src/lib/profile-photo.ts): the type the
// browser sends can be faked.
export const profilePhotoSchema = z
  .file('Choose a photo')
  .min(1, 'Choose a photo')
  .max(MAX_IMAGE_BYTES, `Use a photo up to ${MAX_IMAGE_BYTES / 1024 / 1024} MB`)
  .mime([...IMAGE_MIME_TYPES], 'Use a JPEG, PNG or WebP image')

// The character the user picks instead of a photo.
export const avatarCodeSchema = z.enum(AVATAR_CODES, 'Choose a character')
