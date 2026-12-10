'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import {
  sendMeetupAcceptedEmail,
  sendMeetupCanceledEmail,
  sendMeetupDeclinedEmail,
  sendMeetupRequestedEmail,
  sendMeetupScheduledEmails,
  sendMeetupTimeProposedEmail
} from '@/lib/meetup-emails'
import {
  canCancel,
  isExpiredRequest,
  meetupLanguageCodes,
  meetupPath,
  type MeetupRole
} from '@/lib/meetups'
import { prisma } from '@/lib/prisma'
import { requireLocalGuide, requireSession } from '@/lib/session'
import { fromDateString, todayIn, zonedDateTimeToDate } from '@/lib/time-zones'
import {
  acceptMeetupTimeSchema,
  declineMeetupSchema,
  meetupMessageSchema,
  meetupProposalSchema,
  meetupRequestSchema,
  type MeetupMessageInput,
  type MeetupProposalInput,
  type MeetupRequestInput
} from '@/lib/validations/meetup'

// The meetup id is passed with `.bind(null, meetup.id)` in the page. Bound values come back from
// the browser, so never trust them: every query below also checks the logged-in user is part of
// the meetup. See "Meetup lifecycle" in AGENTS.md for the rules.

// A meetup can be open on several screens; refresh all of them after a change.
function revalidateMeetupPages(meetupId: string) {
  revalidatePath(`/local/requests/${meetupId}`)
  revalidatePath(`/local/meetups/${meetupId}`)
  revalidatePath(`/local/meetups/${meetupId}/chat`)
  revalidatePath(`/traveler/meetups/${meetupId}`)
  revalidatePath(`/traveler/meetups/${meetupId}/chat`)
  revalidatePath('/local/requests')
  revalidatePath('/local/meetups')
  revalidatePath('/traveler/meetups')
}

// The meetup if the user is its traveler or local guide (and its status is one of `statuses`),
// plus which side the user is on.
async function findMyMeetup(meetupId: string, userId: string, statuses: MeetupStatusList) {
  const meetup = await prisma.meetup.findFirst({
    where: {
      id: meetupId,
      OR: [{ travelerId: userId }, { localGuideId: userId }],
      status: { in: statuses }
    },
    select: {
      id: true,
      status: true,
      travelerId: true,
      proposedById: true,
      proposedFor: true,
      proposedMeetingPoint: true,
      proposedLanguageCode: true,
      proposedAt: true,
      practiceLanguageCode: true,
      scheduledFor: true,
      traveler: { select: { profile: { select: { nativeLanguageCodes: true } } } },
      localGuide: { select: { profile: { select: { nativeLanguageCodes: true } } } },
      location: { select: { timeZone: true } }
    }
  })
  if (!meetup) return null
  const role: MeetupRole = meetup.travelerId === userId ? 'traveler' : 'localGuide'
  return { ...meetup, role }
}

type MeetupStatusList = ('PENDING' | 'IN_TALKS' | 'SCHEDULED' | 'COMPLETED')[]

export type MessageFormState = {
  fieldErrors?: Partial<Record<keyof MeetupMessageInput, string[]>>
  error?: string
  values?: { body?: string }
}

/** Sends a chat message. Both the traveler and the local guide can use it. */
export async function sendMeetupMessageAction(
  meetupId: string,
  _prev: MessageFormState,
  formData: FormData
): Promise<MessageFormState> {
  const session = await requireSession()
  const userId = session.user.id

  const parsed = meetupMessageSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values: { body: String(formData.get('body') ?? '') }
    }
  }

  // Same rule as canChat() in src/lib/meetups.ts: no messages before the request is accepted or
  // after a refusal or cancellation.
  const meetup = await findMyMeetup(meetupId, userId, ['IN_TALKS', 'SCHEDULED', 'COMPLETED'])
  if (!meetup) {
    return { error: "You can't send messages in this meetup.", values: parsed.data }
  }

  await prisma.meetupMessage.create({
    data: { meetupId, senderId: userId, body: parsed.data.body }
  })

  revalidateMeetupPages(meetupId)
  return {}
}

export type MeetupRequestFormState = {
  fieldErrors?: Partial<Record<keyof MeetupRequestInput, string[]>>
  error?: string
  values?: Partial<Record<keyof MeetupRequestInput, string>>
}

/**
 * A traveler sends a meetup request to a local guide: the language to practice, the days they're
 * available and a first message. The time is agreed later, in the chat.
 */
export async function requestMeetupAction(
  localGuideId: string,
  _prev: MeetupRequestFormState,
  formData: FormData
): Promise<MeetupRequestFormState> {
  const session = await requireSession()
  const travelerId = session.user.id

  const values = {
    availableFrom: String(formData.get('availableFrom') ?? ''),
    availableUntil: String(formData.get('availableUntil') ?? ''),
    body: String(formData.get('body') ?? '')
  }
  const parsed = meetupRequestSchema.safeParse(values)
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }
  const { availableFrom, availableUntil, body } = parsed.data

  // Rules the database doesn't check (see "Meetup lifecycle" in AGENTS.md).
  if (localGuideId === travelerId) {
    return { error: "You can't send a request to yourself.", values }
  }
  const localGuide = await prisma.user.findFirst({
    where: { id: localGuideId, localGuideStatus: 'APPROVED', status: 'ACTIVE' },
    select: {
      profile: {
        select: { location: { select: { id: true, timeZone: true } } }
      }
    }
  })
  const location = localGuide?.profile?.location
  if (!localGuide?.profile || !location) {
    return { error: "This local guide can't receive requests right now.", values }
  }
  // "Today" in the guide's city, so the check is the same wherever the traveler is.
  if (availableFrom < todayIn(location.timeZone)) {
    return { fieldErrors: { availableFrom: ['Pick today or a later day'] }, values }
  }
  // Expired requests (last available day already passed, see isExpiredRequest) don't count.
  const pendingRequest = await prisma.meetup.findFirst({
    where: {
      travelerId,
      localGuideId,
      status: 'PENDING',
      availableUntil: { gte: fromDateString(todayIn(location.timeZone)) }
    },
    select: { id: true }
  })
  if (pendingRequest) {
    return { error: 'You already have a pending request with this local guide.', values }
  }

  // The meetup and its first message are created together (nested create = one transaction).
  const meetup = await prisma.meetup.create({
    data: {
      travelerId,
      localGuideId,
      locationId: location.id,
      availableFrom: fromDateString(availableFrom),
      availableUntil: fromDateString(availableUntil),
      messages: { create: { senderId: travelerId, body } }
    },
    select: { id: true }
  })

  await sendMeetupRequestedEmail(meetup.id)
  redirect(`/traveler/discover/${localGuideId}/request/sent`)
}

/** The local guide accepts a pending request: they can now chat to agree on a time (IN_TALKS). */
export async function acceptMeetupAction(meetupId: string) {
  const session = await requireLocalGuide()

  const meetup = await prisma.meetup.findFirst({
    where: { id: meetupId, localGuideId: session.user.id, status: 'PENDING' },
    select: { status: true, availableUntil: true, location: { select: { timeZone: true } } }
  })
  // Not this user's request, already answered, or expired (see isExpiredRequest).
  if (!meetup || isExpiredRequest(meetup)) redirect('/local/requests')

  // `status: 'PENDING'` again: if the traveler canceled in the meantime, nothing changes.
  const { count } = await prisma.meetup.updateMany({
    where: { id: meetupId, localGuideId: session.user.id, status: 'PENDING' },
    data: { status: 'IN_TALKS', acceptedAt: new Date() }
  })
  if (count === 0) redirect('/local/requests')

  await sendMeetupAcceptedEmail(meetupId)
  revalidateMeetupPages(meetupId)
  redirect(`/local/requests/${meetupId}/accepted`)
}

/** The local guide declines a pending request, optionally with a quick note for the traveler. */
export async function declineMeetupAction(meetupId: string, formData: FormData) {
  const session = await requireLocalGuide()

  const parsed = declineMeetupSchema.safeParse({ note: formData.get('note') || undefined })
  const note = parsed.success ? parsed.data.note : undefined

  const { count } = await prisma.meetup.updateMany({
    where: { id: meetupId, localGuideId: session.user.id, status: 'PENDING' },
    data: { status: 'REFUSED', refusedAt: new Date() }
  })

  if (count > 0) await sendMeetupDeclinedEmail(meetupId, note)
  revalidateMeetupPages(meetupId)
  redirect('/local/requests')
}

export type ProposalFormState = {
  fieldErrors?: Partial<Record<keyof MeetupProposalInput, string[]>>
  error?: string
  values?: Partial<Record<keyof MeetupProposalInput, string>>
  saved?: boolean
}

/**
 * "Agreed on place and time?": proposes a time and meeting point. Either person can do it while
 * chatting (IN_TALKS) or to reschedule (SCHEDULED). It replaces any open proposal; the other
 * person accepts it with acceptMeetupTimeAction.
 */
export async function proposeMeetupTimeAction(
  meetupId: string,
  _prev: ProposalFormState,
  formData: FormData
): Promise<ProposalFormState> {
  const session = await requireSession()
  const userId = session.user.id

  const values = {
    languageCode: String(formData.get('languageCode') ?? ''),
    date: String(formData.get('date') ?? ''),
    time: String(formData.get('time') ?? ''),
    meetingPoint: String(formData.get('meetingPoint') ?? '')
  }
  const parsed = meetupProposalSchema.safeParse(values)
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  const meetup = await findMyMeetup(meetupId, userId, ['IN_TALKS', 'SCHEDULED'])
  if (!meetup) return { error: "You can't propose a time for this meetup.", values }

  // The date and time were typed in the meetup city's time zone.
  const proposedFor = zonedDateTimeToDate(
    parsed.data.date,
    parsed.data.time,
    meetup.location.timeZone
  )
  if (proposedFor <= new Date()) {
    return { fieldErrors: { date: ['Pick a time in the future'] }, values }
  }
  // Practice a language one of the two speaks natively (same options as the form).
  if (!meetupLanguageCodes(meetup).includes(parsed.data.languageCode)) {
    return {
      fieldErrors: { languageCode: ['Choose a language one of you speaks natively'] },
      values
    }
  }

  await prisma.meetup.update({
    where: { id: meetupId },
    data: {
      proposedFor,
      proposedMeetingPoint: parsed.data.meetingPoint,
      proposedLanguageCode: parsed.data.languageCode,
      proposedById: userId,
      proposedAt: new Date()
    }
  })

  await sendMeetupTimeProposedEmail(meetupId, meetup.role)
  revalidateMeetupPages(meetupId)
  return { saved: true }
}

/**
 * Accepts the other person's proposal: the meetup becomes SCHEDULED with that time and place.
 * Only the person who didn't propose it can accept it, and only before its time.
 */
export type AcceptTimeState = { error?: string }

export async function acceptMeetupTimeAction(
  meetupId: string,
  _prev: AcceptTimeState,
  formData: FormData
): Promise<AcceptTimeState> {
  const session = await requireSession()
  const userId = session.user.id

  const parsed = acceptMeetupTimeSchema.safeParse({ proposedAt: formData.get('proposedAt') })
  if (!parsed.success) return { error: "Couldn't confirm this time. Refresh the page." }

  const meetup = await findMyMeetup(meetupId, userId, ['IN_TALKS', 'SCHEDULED'])
  if (!meetup) return {}
  if (meetup.proposedAt?.getTime() !== parsed.data.proposedAt.getTime()) {
    revalidateMeetupPages(meetupId)
    return { error: 'The proposal changed. Check the new one before confirming.' }
  }
  if (
    !meetup.proposedFor ||
    !meetup.proposedMeetingPoint ||
    meetup.proposedById === userId ||
    meetup.proposedFor <= new Date()
  ) {
    return {}
  }

  // `proposedAt` from the form: only the proposal the user saw can be confirmed. If it was
  // replaced (here or after the read above), nothing is updated.
  const { count } = await prisma.meetup.updateMany({
    where: {
      id: meetupId,
      status: { in: ['IN_TALKS', 'SCHEDULED'] },
      proposedAt: parsed.data.proposedAt
    },
    data: {
      status: 'SCHEDULED',
      scheduledFor: meetup.proposedFor,
      meetingPoint: meetup.proposedMeetingPoint,
      // Proposals made before languages were part of them have none: keep the current one.
      practiceLanguageCode: meetup.proposedLanguageCode ?? meetup.practiceLanguageCode,
      scheduledAt: new Date(),
      proposedFor: null,
      proposedMeetingPoint: null,
      proposedLanguageCode: null,
      proposedById: null,
      proposedAt: null,
      // A new time: "We met!" confirmations from an earlier time don't count.
      travelerCompletedAt: null,
      localGuideCompletedAt: null
    }
  })

  if (count === 0) {
    revalidateMeetupPages(meetupId)
    return { error: 'The proposal changed. Check the new one before confirming.' }
  }

  await sendMeetupScheduledEmails(meetupId)
  revalidateMeetupPages(meetupId)
  return {}
}

/**
 * Cancels a request (traveler only, while PENDING) or a meetup (either person, while IN_TALKS or
 * SCHEDULED, until its time). Same rule as canCancel() in src/lib/meetups.ts.
 */
export async function cancelMeetupAction(meetupId: string) {
  const session = await requireSession()
  const userId = session.user.id

  const meetup = await findMyMeetup(meetupId, userId, ['PENDING', 'IN_TALKS', 'SCHEDULED'])
  if (!meetup || !canCancel(meetup, meetup.role)) return

  const { count } = await prisma.meetup.updateMany({
    where: { id: meetupId, status: meetup.status },
    data: {
      status: 'CANCELED',
      canceledAt: new Date(),
      canceledById: userId,
      proposedFor: null,
      proposedMeetingPoint: null,
      proposedLanguageCode: null,
      proposedById: null,
      proposedAt: null
    }
  })

  if (count > 0) await sendMeetupCanceledEmail(meetupId, meetup.role)
  revalidateMeetupPages(meetupId)
  redirect(meetupPath(meetup.role, meetupId))
}

/**
 * "We met!": records when this user confirmed the meetup happened. When both the traveler and
 * the local guide have confirmed, the meetup becomes COMPLETED.
 */
export async function markMeetupAsMetAction(meetupId: string) {
  const session = await requireSession()
  const userId = session.user.id

  // Same rule as canMarkAsMet() in src/lib/meetups.ts.
  const meetup = await prisma.meetup.findFirst({
    where: {
      id: meetupId,
      OR: [{ travelerId: userId }, { localGuideId: userId }],
      status: 'SCHEDULED',
      scheduledFor: { lte: new Date() }
    },
    select: { travelerId: true }
  })
  if (!meetup) return

  const now = new Date()
  const isTraveler = meetup.travelerId === userId

  await prisma.$transaction([
    // 1. Save this user's confirmation (only the first time they press the button).
    prisma.meetup.updateMany({
      where: isTraveler
        ? { id: meetupId, travelerCompletedAt: null }
        : { id: meetupId, localGuideCompletedAt: null },
      data: isTraveler ? { travelerCompletedAt: now } : { localGuideCompletedAt: now }
    }),
    // 2. If both have now confirmed, complete the meetup (and forget any open proposal).
    prisma.meetup.updateMany({
      where: {
        id: meetupId,
        status: 'SCHEDULED',
        travelerCompletedAt: { not: null },
        localGuideCompletedAt: { not: null }
      },
      data: {
        status: 'COMPLETED',
        proposedFor: null,
        proposedMeetingPoint: null,
        proposedLanguageCode: null,
        proposedById: null,
        proposedAt: null
      }
    })
  ])

  revalidateMeetupPages(meetupId)
}

/**
 * Withdraws the user's own open time proposal before the other person confirms it. A scheduled
 * meetup keeps its current time.
 */
export async function withdrawMeetupTimeAction(meetupId: string) {
  const session = await requireSession()
  const userId = session.user.id

  await prisma.meetup.updateMany({
    where: {
      id: meetupId,
      OR: [{ travelerId: userId }, { localGuideId: userId }],
      status: { in: ['IN_TALKS', 'SCHEDULED'] },
      proposedById: userId
    },
    data: {
      proposedFor: null,
      proposedMeetingPoint: null,
      proposedLanguageCode: null,
      proposedById: null,
      proposedAt: null
    }
  })

  revalidateMeetupPages(meetupId)
}
