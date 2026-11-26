import 'server-only'

import type { MeetupStatus, ReviewRole } from '@/generated/prisma/client'
import type { MeetupRole } from '@/lib/meetups'
import { prisma } from '@/lib/prisma'

// Reviews: after a meetup, the traveler reviews the local guide and the local guide reviews the
// traveler (see "Reviews" in AGENTS.md).
//
// Ratings and review lists count every review a person received, whichever side they were on.
// Each review still stores that side (`recipientRole`), in case we want to split them later.

/** The review role of a meetup side: what the *recipient* of a review written by `role` was. */
export function recipientRoleOf(authorRole: MeetupRole): ReviewRole {
  return authorRole === 'traveler' ? 'LOCAL_GUIDE' : 'TRAVELER'
}

/**
 * A user can review the other person once they pressed "We met!" themselves (the meetup doesn't
 * need to be COMPLETED yet), and only once per meetup.
 */
export function canWriteReview(
  meetup: {
    status: MeetupStatus
    travelerCompletedAt: Date | null
    localGuideCompletedAt: Date | null
  },
  role: MeetupRole
) {
  const iConfirmed =
    role === 'traveler'
      ? meetup.travelerCompletedAt !== null
      : meetup.localGuideCompletedAt !== null
  return (meetup.status === 'SCHEDULED' || meetup.status === 'COMPLETED') && iConfirmed
}

export type ReviewStats = { average: number | null; count: number }

const NO_REVIEWS: ReviewStats = { average: null, count: 0 }

/** Average rating and number of reviews received, for several users at once (one query). */
export async function getReviewStatsForUsers(userIds: string[]): Promise<Map<string, ReviewStats>> {
  const groups = await prisma.review.groupBy({
    by: ['recipientId'],
    where: { recipientId: { in: userIds } },
    _avg: { rating: true },
    _count: { _all: true }
  })
  const stats = new Map(userIds.map((id) => [id, NO_REVIEWS]))
  for (const group of groups) {
    stats.set(group.recipientId, { average: group._avg.rating, count: group._count._all })
  }
  return stats
}

/** Average rating and number of reviews one user received. */
export async function getReviewStats(userId: string): Promise<ReviewStats> {
  return (await getReviewStatsForUsers([userId])).get(userId) ?? NO_REVIEWS
}

// The author as other users see them: display name and nationality, never their email.
const authorSelect = {
  id: true,
  name: true,
  profile: { select: { displayName: true, nationalityCode: true } }
} as const

const reviewSelect = {
  id: true,
  rating: true,
  comment: true,
  createdAt: true,
  author: { select: authorSelect }
} as const

/** Every review a user received, newest first. */
export async function getReviewsReceived(userId: string) {
  return prisma.review.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: 'desc' },
    select: reviewSelect
  })
}

export type ReviewItem = Awaited<ReturnType<typeof getReviewsReceived>>[number]

export async function getLatestReviewWithComment(userId: string) {
  return prisma.review.findFirst({
    where: { recipientId: userId, comment: { not: null } },
    orderBy: { createdAt: 'desc' },
    select: reviewSelect
  })
}

/** The reviews of one meetup, split into the one the user wrote and the one they received. */
export async function getMeetupReviews(meetupId: string, userId: string) {
  const reviews = await prisma.review.findMany({
    where: { meetupId },
    select: { ...reviewSelect, authorId: true }
  })
  return {
    given: reviews.find((review) => review.authorId === userId) ?? null,
    received: reviews.find((review) => review.authorId !== userId) ?? null
  }
}

/**
 * For the past meetups lists: among `meetupIds`, the meetups where the user already wrote their
 * review ("Review given") and the ones where they got one ("Review received").
 */
export async function getMeetupReviewFlags(userId: string, meetupIds: string[]) {
  const reviews = await prisma.review.findMany({
    where: {
      meetupId: { in: meetupIds },
      OR: [{ authorId: userId }, { recipientId: userId }]
    },
    select: { meetupId: true, authorId: true }
  })
  return {
    given: new Set(reviews.filter((r) => r.authorId === userId).map((r) => r.meetupId)),
    received: new Set(reviews.filter((r) => r.authorId !== userId).map((r) => r.meetupId))
  }
}
