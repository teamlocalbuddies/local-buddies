import 'server-only'

import { del, put } from '@vercel/blob'

import type { AvatarCode } from '@/lib/constants/avatars'
import { avatarCodeSchema, profilePhotoSchema } from '@/lib/validations/profile-photo'

// Profile photos live in Vercel Blob (a public store): the database only keeps their URL in
// UserProfile.photoUrl. Needs BLOB_READ_WRITE_TOKEN (see .env.example).

const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const
const BLOB_ENV = process.env.VERCEL_ENV ?? 'development'
type ImageType = keyof typeof EXTENSIONS

/** True when uploads are set up (the token is in the environment). */
export function canUploadPhotos() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

/**
 * The real image type from the file's first bytes, or null if it isn't a JPEG, PNG or WebP.
 * The browser's `file.type` can be faked, and the store is public, so we check the content.
 */
export async function detectImageType(file: File): Promise<ImageType | null> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const startsWith = (...values: number[]) => values.every((value, i) => bytes[i] === value)

  if (startsWith(0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png'
  // "RIFF" …4 bytes… "WEBP"
  const ascii = String.fromCharCode(...bytes)
  if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP') return 'image/webp'
  return null
}

/** Uploads a user's photo and returns its public URL. The random suffix makes every URL new. */
export async function uploadPhoto(userId: string, file: File, type: ImageType) {
  const blob = await put(`${BLOB_ENV}/profile-photos/${userId}.${EXTENSIONS[type]}`, file, {
    access: 'public',
    contentType: type,
    addRandomSuffix: true
  })
  return blob.url
}

/** Deletes a photo from the store. A failure is only logged: the profile is already updated. */
export async function deletePhoto(url: string) {
  try {
    await del(url)
  } catch (error) {
    console.error('Could not delete the old profile photo', error)
  }
}

export type AvatarFields =
  { photoUrl: string; avatarCode: null } | { photoUrl: null; avatarCode: AvatarCode }

/**
 * Reads the avatar the form sends (`avatarCode` or `photo`) and uploads the photo. Returns the
 * fields to save on the profile in one update: the other one is always null.
 */
export async function prepareAvatar(
  userId: string,
  formData: FormData
): Promise<{ fields: AvatarFields } | { error: string }> {
  const avatarCode = formData.get('avatarCode')
  if (avatarCode !== null) {
    const parsed = avatarCodeSchema.safeParse(avatarCode)
    if (!parsed.success) return { error: parsed.error.issues[0].message }
    return { fields: { photoUrl: null, avatarCode: parsed.data } }
  }

  const parsed = profilePhotoSchema.safeParse(formData.get('photo'))
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const type = await detectImageType(parsed.data)
  if (!type) return { error: 'Use a JPEG, PNG or WebP image' }

  if (!canUploadPhotos()) {
    return { error: 'Photo uploads are not set up (BLOB_READ_WRITE_TOKEN is missing).' }
  }

  try {
    return { fields: { photoUrl: await uploadPhoto(userId, parsed.data, type), avatarCode: null } }
  } catch (error) {
    console.error('Could not upload the profile photo', { userId, error })
    return { error: "Your photo couldn't be uploaded. Please try again." }
  }
}
