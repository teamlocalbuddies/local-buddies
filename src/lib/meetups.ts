import 'server-only'

import type { MeetupStatus, Prisma } from '@/generated/prisma/client'
import { prisma } from '@/lib/prisma'
import { todayIn, toDateString } from '@/lib/time-zones'

// Data helpers for the meetup screens, shared by the traveler and local pages.
//
// `role` is the side the logged-in user is on in a meetup: the `traveler` who sent the request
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
      photoUrl: true,
      avatarCode: true,
      nationalityCode: true,
      nativeLanguageCodes: true,
      learningLanguageCodes: true,
      interestCodes: true,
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
  orderBy = { invitedAt: 'desc' }
}: {
  userId: string
  role: MeetupRole
  statuses: MeetupStatus[]
  // Newest requests first by default. Scheduled meetups usually use { scheduledFor: 'asc' }.
  orderBy?: Prisma.MeetupOrderByWithRelationInput
}) {
  return prisma.meetup.findMany({
    where: { ...whereUserIs(role, userId), status: { in: statuses } },
    orderBy,
    select: {
      id: true,
      status: true,
      availableFrom: true,
      availableUntil: true,
      scheduledFor: true,
      proposedFor: true,
      practiceLanguageCode: true,
      location: { select: { name: true, timeZone: true } },
      traveler: {
        select: {
          id: true,
          name: true,
          profile: {
            select: { displayName: true, photoUrl: true, avatarCode: true, nationalityCode: true }
          }
        }
      },
      localGuide: {
        select: {
          id: true,
          name: true,
          profile: { select: { displayName: true, photoUrl: true, avatarCode: true } }
        }
      },
      // The first message is always the traveler's request message.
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
      location: { select: { name: true, countryCode: true, timeZone: true } },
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
 * A PENDING request expires when the last day the traveler is available has passed (in the
 * meetup's city). It stays PENDING in the database; screens show it as expired and it can't be
 * accepted anymore.
 */
export function isExpiredRequest(meetup: {
  status: MeetupStatus
  availableUntil: Date
  location: { timeZone: string }
}) {
  return (
    meetup.status === 'PENDING' &&
    toDateString(meetup.availableUntil) < todayIn(meetup.location.timeZone)
  )
}

/** A time proposal can be accepted until its time has passed. */
export function hasOpenProposal(meetup: { proposedFor: Date | null }) {
  return meetup.proposedFor !== null && meetup.proposedFor > new Date()
}

/** Times are proposed while chatting, and to reschedule a scheduled meetup. */
export function canProposeTime(status: MeetupStatus) {
  return status === 'IN_TALKS' || status === 'SCHEDULED'
}

/**
 * Either person can cancel while chatting or once scheduled, until the meetup's time. After that,
 * "We met!" is the only next step (or proposing a new time). A PENDING request can only be
 * canceled by the traveler (the local guide declines it instead).
 */
export function canCancel(
  meetup: { status: MeetupStatus; scheduledFor: Date | null },
  role: MeetupRole
) {
  if (meetup.status === 'SCHEDULED') {
    return meetup.scheduledFor === null || meetup.scheduledFor > new Date()
  }
  return meetup.status === 'IN_TALKS' || (meetup.status === 'PENDING' && role === 'traveler')
}

/** Chat opens when the local guide accepts the request, and closes if the meetup is canceled. */
export function canChat(status: MeetupStatus) {
  return status === 'IN_TALKS' || status === 'SCHEDULED' || status === 'COMPLETED'
}

/** "We met!" can be pressed on a scheduled meetup once its time has passed. */
export function canMarkAsMet(meetup: { status: MeetupStatus; scheduledFor: Date | null }) {
  return (
    meetup.status === 'SCHEDULED' &&
    meetup.scheduledFor !== null &&
    meetup.scheduledFor <= new Date()
  )
}

/** The meetup's page for one side: travelers and local guides have their own screens. */
export function meetupPath(role: MeetupRole, meetupId: string) {
  return role === 'traveler' ? `/traveler/meetups/${meetupId}` : `/local/meetups/${meetupId}`
}

type PersonLanguages = { profile: { nativeLanguageCodes: string[] } | null }

/**
 * The languages a meetup can practice: every language one of the two people speaks natively, so
 * there's always a native speaker. Used by the "Set meetup time" form and proposeMeetupTimeAction.
 */
export function meetupLanguageCodes(meetup: {
  traveler: PersonLanguages
  localGuide: PersonLanguages
}) {
  return [
    ...new Set([
      ...(meetup.localGuide.profile?.nativeLanguageCodes ?? []),
      ...(meetup.traveler.profile?.nativeLanguageCodes ?? [])
    ])
  ]
}
