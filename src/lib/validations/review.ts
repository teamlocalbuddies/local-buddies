import { z } from 'zod'

export const REVIEW_COMMENT_MAX_LENGTH = 400

// "Write a review" form (/traveler/meetups/[id]/review and /local/meetups/[id]/review).
export const reviewSchema = z.object({
  rating: z.coerce
    .number('Pick a rating')
    .int('Pick a rating')
    .min(1, 'Pick 1 to 5 stars')
    .max(5, 'Pick 1 to 5 stars'),
  // Optional. An empty box is saved as null.
  comment: z
    .string()
    .trim()
    .max(REVIEW_COMMENT_MAX_LENGTH, `Use up to ${REVIEW_COMMENT_MAX_LENGTH} characters`)
    .transform((comment) => comment || null)
})

export type ReviewInput = z.input<typeof reviewSchema>
