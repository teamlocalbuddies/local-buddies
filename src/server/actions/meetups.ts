'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'
import { requireLocalGuide, requireSession } from '@/lib/session'
import {
  meetupMessageSchema,
  meetupRequestSchema,
  type MeetupMessageInput,
  type MeetupRequestInput
} from '@/lib/validations/meetup'

// The meetup id is passed with `.bind(null, meetup.id)` in the page. Bound values come back from
// the browser, so never trust them: every query below also checks the logged-in user is part of
// the meetup.

// Each meetup can be open on three screens; refresh all of them after a change.
function revalidateMeetupPages(meetupId: string) {
  revalidatePath(`/local/requests/${meetupId}`)
  revalidatePath(`/local/meetups/${meetupId}`)
  revalidatePath(`/traveler/meetups/${meetupId}`)
}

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

  // Same rule as canChat() in src/lib/meetups.ts: no messages after a refusal or cancellation.
  const meetup = await prisma.meetup.findFirst({
    where: {
      id: meetupId,
      OR: [{ travelerId: userId }, { localGuideId: userId }],
      status: { in: ['PENDING', 'ACCEPTED', 'COMPLETED'] }
    },
    select: { id: true }
  })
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
  values?: { body?: string; practiceLanguageCode?: string }
}

/** A traveler sends a meetup request (with a first message) to a local guide. */
export async function requestMeetupAction(
  localGuideId: string,
  _prev: MeetupRequestFormState,
  formData: FormData
): Promise<MeetupRequestFormState> {
  const session = await requireSession()
  const travelerId = session.user.id

  const values = {
    body: String(formData.get('body') ?? ''),
    practiceLanguageCode: String(formData.get('practiceLanguageCode') ?? '')
  }
  const parsed = meetupRequestSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }
  const { practiceLanguageCode, scheduledFor, body } = parsed.data

  // Rules the database doesn't check (see "Meetup lifecycle" in AGENTS.md).
  if (localGuideId === travelerId) {
    return { error: "You can't send a request to yourself.", values }
  }
  const localGuide = await prisma.user.findFirst({
    where: { id: localGuideId, localGuideStatus: 'APPROVED', status: 'ACTIVE' },
    select: { profile: { select: { locationId: true, nativeLanguageCodes: true } } }
  })
  const locationId = localGuide?.profile?.locationId
  if (!localGuide?.profile || !locationId) {
    return { error: "This local guide can't receive requests right now.", values }
  }
  if (!localGuide.profile.nativeLanguageCodes.includes(practiceLanguageCode)) {
    return {
      fieldErrors: { practiceLanguageCode: ['Choose a language this local guide speaks'] },
      values
    }
  }
  const pendingRequest = await prisma.meetup.findFirst({
    where: { travelerId, localGuideId, status: 'PENDING' },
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
      locationId,
      practiceLanguageCode,
      scheduledFor,
      messages: { create: { senderId: travelerId, body } }
    },
    select: { id: true }
  })

  redirect(`/traveler/meetups/${meetup.id}`)
}

/** The local guide accepts a pending request. */
export async function acceptMeetupAction(meetupId: string) {
  const session = await requireLocalGuide()

  // updateMany lets us check the owner, the status and the date in the same query.
  // Requests whose date has passed can't be accepted (see isExpiredRequest in src/lib/meetups.ts).
  const now = new Date()
  const { count } = await prisma.meetup.updateMany({
    where: {
      id: meetupId,
      localGuideId: session.user.id,
      status: 'PENDING',
      scheduledFor: { gt: now }
    },
    data: { status: 'ACCEPTED', acceptedAt: now }
  })
  // Nothing updated: not this user's request, already answered, or expired.
  if (count === 0) redirect('/local/requests')

  revalidateMeetupPages(meetupId)
  redirect(`/local/meetups/${meetupId}`)
}

/** The local guide declines a pending request. */
export async function declineMeetupAction(meetupId: string) {
  const session = await requireLocalGuide()

  await prisma.meetup.updateMany({
    where: { id: meetupId, localGuideId: session.user.id, status: 'PENDING' },
    data: { status: 'REFUSED', refusedAt: new Date() }
  })

  revalidateMeetupPages(meetupId)
  redirect('/local/requests')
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
      status: 'ACCEPTED',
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
    // 2. If both have now confirmed, complete the meetup.
    prisma.meetup.updateMany({
      where: {
        id: meetupId,
        status: 'ACCEPTED',
        travelerCompletedAt: { not: null },
        localGuideCompletedAt: { not: null }
      },
      data: { status: 'COMPLETED' }
    })
  ])

  revalidateMeetupPages(meetupId)
}
