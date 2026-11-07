import { z } from 'zod'

import { LANGUAGE_CODES } from '@/lib/constants/languages'

export const MESSAGE_MAX_LENGTH = 1000

const messageBody = z
  .string()
  .trim()
  .min(1, 'Write a message first')
  .max(MESSAGE_MAX_LENGTH, `Messages can have up to ${MESSAGE_MAX_LENGTH} characters`)

export const meetupMessageSchema = z.object({
  body: messageBody
})

export type MeetupMessageInput = z.infer<typeof meetupMessageSchema>

// A traveler's meetup request to a local guide (/traveler/discover/[userId]).
export const meetupRequestSchema = z.object({
  practiceLanguageCode: z.enum(LANGUAGE_CODES, 'Choose a language'),
  // ISO date string from the form, e.g. "2026-11-08T23:30:00.000Z" (see request-meetup-form.tsx).
  scheduledFor: z.coerce
    .date('Pick a date and time')
    .refine((date) => date > new Date(), 'Pick a date and time in the future'),
  body: messageBody
})

export type MeetupRequestInput = z.infer<typeof meetupRequestSchema>
