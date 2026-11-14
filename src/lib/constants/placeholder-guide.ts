import { CHARACTERS } from '@/lib/constants/profile-options'

export type BadgeTier = 'gold' | 'silver' | 'bronze' | 'locked'

export const PLACEHOLDER_GUIDE = {
  rating: 4.9,
  reviewCount: 23,
  badges: ['gold', 'silver', 'bronze'] as BadgeTier[],
  profileBadges: ['gold', 'silver', 'bronze', 'bronze', 'locked'] as BadgeTier[],
  interests: ['Cafés', 'Vintage', 'Photography', 'Music', 'Art'],
  isVerified: true,
  review: { author: 'Alex', countryName: 'Canada', stars: 5 }
}

export function getPlaceholderCharacter(userId: string) {
  const sum = [...userId].reduce((total, char) => total + char.charCodeAt(0), 0)
  return CHARACTERS[sum % CHARACTERS.length].value
}
