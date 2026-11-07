import 'server-only'

import type { MeetupStatus } from '@/generated/prisma/client'
import { prisma } from '@/lib/prisma'

// Data helpers for the meetup screens, shared by the traveler and local pages.
//
// `role` is the side the logged-in user is on in a meetup: the `traveler` who sent the invitation
// or the `localGuide` who received it. Every query filters by the user's id, so users only ever
// see their own meetups.
export type MeetupRole = 'traveler' | 'localGuide'

// Public info about the other person. Never select email or other private fields here.
// Show their name with getDisplayName() from '@/lib/display-name'.
const personSelect = {
  id: true,
  name: true,
  profile: {
    select: {
      displayName: true,
      nativeLanguageCodes: true,
      learningLanguageCodes: true,
      bio: true
    }
  }
} as const

function whereUserIs(role: MeetupRole, userId: string) {
  return role === 'traveler' ? { travelerId: userId } : { localGuideId: userId }
}

/** Meetups for list screens (requests, my meetups), with the first message as an excerpt. */
export async function getMeetupList({
  userId,
  role,
  statuses,
  scheduled,
  newestFirst = false
}: {
  userId: string
  role: MeetupRole
  statuses: MeetupStatus[]
  // Only meetups planned in the future ('upcoming') or whose time has passed ('past').
  scheduled?: 'upcoming' | 'past'
  newestFirst?: boolean
}) {
  const now = new Date()
  const scheduledFor =
    scheduled === 'upcoming' ? { gt: now } : scheduled === 'past' ? { lte: now } : undefined

  return prisma.meetup.findMany({
    where: { ...whereUserIs(role, userId), status: { in: statuses }, scheduledFor },
    orderBy: { scheduledFor: newestFirst ? 'desc' : 'asc' },
    select: {
      id: true,
      status: true,
      scheduledFor: true,
      practiceLanguageCode: true,
      location: { select: { name: true } },
      traveler: { select: { name: true, profile: { select: { displayName: true } } } },
      localGuide: { select: { name: true, profile: { select: { displayName: true } } } },
      // The first message is always the traveler's invitation message.
      messages: { orderBy: { createdAt: 'asc' }, take: 1, select: { body: true } }
    }
  })
}

export type MeetupListItem = Awaited<ReturnType<typeof getMeetupList>>[number]

/** One meetup with both people and the whole chat, or `null` if the user isn't part of it. */
export async function getMeetupDetail({
  meetupId,
  userId,
  role
}: {
  meetupId: string
  userId: string
  role: MeetupRole
}) {
  return prisma.meetup.findFirst({
    where: { id: meetupId, ...whereUserIs(role, userId) },
    include: {
      location: { select: { name: true, countryCode: true } },
      traveler: { select: personSelect },
      localGuide: { select: personSelect },
      messages: {
        orderBy: { createdAt: 'asc' },
        select: { id: true, body: true, createdAt: true, senderId: true }
      }
    }
  })
}

export type MeetupDetail = NonNullable<Awaited<ReturnType<typeof getMeetupDetail>>>

/**
 * A PENDING request whose date has passed can't be accepted anymore (otherwise both people could
 * press "We met!" right away). It stays PENDING in the database; screens show it as expired.
 */
export function isExpiredRequest(meetup: { status: MeetupStatus; scheduledFor: Date }) {
  return meetup.status === 'PENDING' && meetup.scheduledFor <= new Date()
}

/** Chat is open until a meetup is refused or canceled. */
export function canChat(status: MeetupStatus) {
  return status === 'PENDING' || status === 'ACCEPTED' || status === 'COMPLETED'
}

/** "We met!" can be pressed on an accepted meetup once its scheduled time has passed. */
export function canMarkAsMet(meetup: { status: MeetupStatus; scheduledFor: Date }) {
  return meetup.status === 'ACCEPTED' && meetup.scheduledFor <= new Date()
}
