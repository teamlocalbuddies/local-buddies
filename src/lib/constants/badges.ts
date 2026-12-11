export const BADGE_TIERS = ['bronze', 'silver', 'gold', 'platinum', 'diamond'] as const

export type EarnedBadgeTier = (typeof BADGE_TIERS)[number]
export type BadgeTier = EarnedBadgeTier | 'locked'

export const BADGE_TIER_LABELS: Record<BadgeTier, string> = {
  locked: 'Locked',
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  platinum: 'Platinum',
  diamond: 'Diamond'
}

type BadgeDefinition = {
  code: string
  name: string
  eligibleRole: 'localGuide' | 'traveler' | 'both'
  description: string
  thresholds: readonly [number, number, number, number, number]
}

const MEETUP_THRESHOLDS = [1, 3, 5, 7, 10] as const

export const BADGES = [
  {
    code: 'localMeetups',
    name: 'I know the way',
    eligibleRole: 'localGuide',
    description: 'Complete meetups as a local guide.',
    thresholds: MEETUP_THRESHOLDS
  },
  {
    code: 'travelerMeetups',
    name: 'Show me the way',
    eligibleRole: 'traveler',
    description: 'Complete meetups as a traveler.',
    thresholds: MEETUP_THRESHOLDS
  },
  {
    code: 'travelerCountries',
    name: 'Citizen of the world',
    eligibleRole: 'traveler',
    description: 'Complete meetups as a traveler in different countries.',
    thresholds: [2, 3, 5, 7, 10]
  },
  {
    code: 'hostedNationalities',
    name: 'Host of the nations',
    eligibleRole: 'localGuide',
    description: 'Complete meetups as a local guide with travelers of different nationalities.',
    thresholds: [3, 6, 10, 15, 20]
  },
  {
    code: 'accountMonths',
    name: 'Been here for a while',
    eligibleRole: 'both',
    description: 'Reach milestones since creating your account.',
    thresholds: [1, 6, 12, 36, 60]
  },
  {
    code: 'practiceLanguages',
    name: 'Let’s talk',
    eligibleRole: 'both',
    description: 'Practice different languages at completed meetups.',
    thresholds: [2, 3, 4, 5, 6]
  }
] as const satisfies readonly BadgeDefinition[]

export type BadgeCode = (typeof BADGES)[number]['code']

export type BadgeCounts = Record<BadgeCode, number>

export type BadgeProgress = {
  badge: (typeof BADGES)[number]
  tier: BadgeTier
  value: number
  next: { tier: EarnedBadgeTier; target: number } | null
}
