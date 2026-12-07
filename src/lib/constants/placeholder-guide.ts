export type BadgeTier = 'gold' | 'silver' | 'bronze' | 'locked'

export const PLACEHOLDER_GUIDE = {
  badges: ['gold', 'silver', 'bronze'] as BadgeTier[],
  profileBadges: ['gold', 'silver', 'bronze', 'bronze', 'locked'] as BadgeTier[],
  isVerified: true
}
