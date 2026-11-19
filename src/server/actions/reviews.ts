'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

import { meetupPath, type MeetupRole } from '@/lib/meetups'
import { prisma } from '@/lib/prisma'
import { canWriteReview, recipientRoleOf } from '@/lib/reviews'
import { requireSession } from '@/lib/session'
import { reviewSchema, type ReviewInput } from '@/lib/validations/review'

export type ReviewFormState = {
  fieldErrors?: Partial<Record<keyof ReviewInput, string[]>>
  error?: string
  values?: { rating: string; comment: string }
}

/**
 * Writes the logged-in user's review of the other person in a meetup. Allowed once they pressed
 * "We met!" (canWriteReview), and only once per meetup. The meetup id is bound in the page, so
 * we check here that the user is part of it.
 */
export async function createReviewAction(
  meetupId: string,
  _prev: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  const session = await requireSession()
  const userId = session.user.id

  const values = {
    rating: String(formData.get('rating') ?? ''),
    comment: String(formData.get('comment') ?? '')
  }
  const parsed = reviewSchema.safeParse(values)
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values }
  }

  const meetup = await prisma.meetup.findFirst({
    where: { id: meetupId, OR: [{ travelerId: userId }, { localGuideId: userId }] },
    select: {
      travelerId: true,
      localGuideId: true,
      status: true,
      travelerCompletedAt: true,
      localGuideCompletedAt: true
    }
  })
  if (!meetup) return { error: "You can't review this meetup.", values }

  const role: MeetupRole = meetup.travelerId === userId ? 'traveler' : 'localGuide'
  if (!canWriteReview(meetup, role)) {
    return { error: 'You can review this meetup after you confirm you met.', values }
  }

  // createMany + skipDuplicates: if a review by this user already exists for this meetup
  // (@@unique), nothing is written, even if the form is sent twice at the same time.
  const { count } = await prisma.review.createMany({
    skipDuplicates: true,
    data: {
      meetupId,
      authorId: userId,
      recipientId: role === 'traveler' ? meetup.localGuideId : meetup.travelerId,
      recipientRole: recipientRoleOf(role),
      rating: parsed.data.rating,
      comment: parsed.data.comment
    }
  })
  if (count === 0) return { error: 'You already reviewed this meetup.', values }

  // Every screen that shows ratings or this meetup.
  revalidatePath('/', 'layout')
  // Back to the meetup, where both reviews are shown.
  redirect(meetupPath(role, meetupId))
}
