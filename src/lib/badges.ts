import 'server-only'

import { Prisma } from '@/generated/prisma/client'
import { BADGES, BADGE_TIERS, type BadgeCounts, type BadgeProgress } from '@/lib/constants/badges'
import { prisma } from '@/lib/prisma'

type BadgeCountRow = Omit<BadgeCounts, 'accountMonths'> & {
  id: string
  createdAt: Date
}

function accountAgeInMonths(createdAt: Date, now: Date) {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  const months = (year - createdAt.getUTCFullYear()) * 12 + month - createdAt.getUTCMonth()

  // For short months, the anniversary falls on the last day of the month.
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const anniversary = new Date(createdAt)
  anniversary.setUTCFullYear(year, month, Math.min(createdAt.getUTCDate(), lastDay))
  return Math.max(0, months - (now < anniversary ? 1 : 0))
}

/** Badge progress for a whole page of users in one query. */
export async function getBadgeProgressForUsers(userIds: string[]) {
  if (userIds.length === 0) return new Map<string, BadgeProgress[]>()

  // The left join includes users with zero meetups. DISTINCT counts each country,
  // nationality and language only once, and skips missing profile and language values.
  const rows = await prisma.$queryRaw<BadgeCountRow[]>`
    SELECT u.id, u."createdAt",
      (COUNT(*) FILTER (WHERE m."localGuideId" = u.id))::int AS "localMeetups",
      (COUNT(*) FILTER (WHERE m."travelerId" = u.id))::int AS "travelerMeetups",
      (COUNT(DISTINCT loc."countryCode") FILTER (WHERE m."travelerId" = u.id))::int AS "travelerCountries",
      (COUNT(DISTINCT traveler."nationalityCode") FILTER (WHERE m."localGuideId" = u.id))::int AS "hostedNationalities",
      COUNT(DISTINCT m."practiceLanguageCode")::int AS "practiceLanguages"
    FROM "user" AS u
    LEFT JOIN "meetup" AS m
      ON (m."travelerId" = u.id OR m."localGuideId" = u.id) AND m.status = 'COMPLETED'
    LEFT JOIN "location" AS loc ON loc.id = m."locationId"
    LEFT JOIN "user_profile" AS traveler ON traveler."userId" = m."travelerId"
    WHERE u.id IN (${Prisma.join(userIds)})
    GROUP BY u.id
  `

  const now = new Date()
  const progressByUser = new Map<string, BadgeProgress[]>()
  for (const row of rows) {
    const counts: BadgeCounts = {
      ...row,
      accountMonths: accountAgeInMonths(row.createdAt, now)
    }
    const progress = BADGES.map<BadgeProgress>((badge) => {
      const { thresholds } = badge
      const value = counts[badge.code]
      const nextIndex = thresholds.findIndex((target) => value < target)

      if (nextIndex === -1) return { badge, tier: 'diamond', value, next: null }
      return {
        badge,
        tier: BADGE_TIERS[nextIndex - 1] ?? 'locked',
        value,
        next: { tier: BADGE_TIERS[nextIndex], target: thresholds[nextIndex] }
      }
    })
    progressByUser.set(row.id, progress)
  }
  return progressByUser
}

export async function getBadgeProgress(userId: string) {
  return (await getBadgeProgressForUsers([userId])).get(userId) ?? []
}

const TIER_ORDER = ['locked', ...BADGE_TIERS] as const

export function getTopBadges(badges: BadgeProgress[]) {
  return badges
    .filter(({ tier }) => tier !== 'locked')
    .sort((a, b) => TIER_ORDER.indexOf(b.tier) - TIER_ORDER.indexOf(a.tier))
    .slice(0, 3)
}
