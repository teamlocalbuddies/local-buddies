// Interests users pick for their profile (T-06 / L-04, C-08a). Saved as codes in
// UserProfile.interestCodes, e.g. ["hiking", "cafes"]. Show them with getInterestLabel().
// Adding one here is enough (it's a constant, not a table); never rename or remove a code that
// users may have saved.
export const INTERESTS = [
  { value: 'hiking', label: 'Hiking' },
  { value: 'history', label: 'History' },
  { value: 'food', label: 'Food' },
  { value: 'cafes', label: 'Cafés' },
  { value: 'anime', label: 'Anime' },
  { value: 'nightlife', label: 'Nightlife' },
  { value: 'art', label: 'Art' },
  { value: 'music', label: 'Music' },
  { value: 'photography', label: 'Photography' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'nature', label: 'Nature' },
  { value: 'sports', label: 'Sports' },
  { value: 'temples', label: 'Temples' },
  { value: 'street-food', label: 'Street food' },
  { value: 'vintage', label: 'Vintage' },
  { value: 'gaming', label: 'Gaming' }
] as const

export const INTEREST_CODES = INTERESTS.map((interest) => interest.value)

export type InterestCode = (typeof INTERESTS)[number]['value']

// Profiles need at least this many interests (profileSchema).
export const MIN_INTERESTS = 3

/** "street-food" → "Street food". Unknown codes are shown as they are. */
export function getInterestLabel(code: string) {
  return INTERESTS.find((interest) => interest.value === code)?.label ?? code
}

/** Labels for a list of codes, in the order of INTERESTS (the same order on every screen). */
export function getInterestLabels(codes: string[]) {
  return INTERESTS.filter(({ value }) => codes.includes(value)).map(({ label }) => label)
}

// Profile photos (onboarding "Choose your avatar" and /profile/edit-avatar). 2 MB keeps Vercel Blob storage
// small (free plan) and stays under the Server Action limit in next.config.ts (3 MB).
export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
