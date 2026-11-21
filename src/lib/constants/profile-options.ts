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

export const CHARACTERS = [
  { value: 'dog', label: 'Dog' },
  { value: 'crocodile', label: 'Crocodile' },
  { value: 'cat', label: 'Cat' },
  { value: 'fox', label: 'Fox' },
  { value: 'panda', label: 'Panda' },
  { value: 'rabbit', label: 'Rabbit' }
] as const

export const CHARACTER_CODES = CHARACTERS.map((character) => character.value)

export const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png'] as const
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

// Area chips are local UI selections, not Location records or profile fields.
export const AREAS_BY_CITY: Record<string, readonly string[]> = {
  Tokyo: ['Shibuya', 'Shinjuku', 'Asakusa', 'Akihabara', 'Harajuku', 'Ginza', 'Ueno', 'Roppongi'],
  Vancouver: ['Downtown', 'Gastown', 'Kitsilano', 'Mount Pleasant', 'Yaletown', 'West End'],
  Toronto: ['Downtown', 'Kensington Market', 'The Annex', 'Yorkville', 'Leslieville']
}
