import { z } from 'zod'

import { LANGUAGE_CODES } from '@/lib/constants/languages'

export const MESSAGE_MAX_LENGTH = 1000
export const REQUEST_MESSAGE_MAX_LENGTH = 200
export const MEETING_POINT_MAX_LENGTH = 200

function messageBodySchema(maxLength: number) {
  return z
    .string()
    .trim()
    .min(1, 'Write a message first')
    .max(maxLength, `Messages can have up to ${maxLength} characters`)
}

const messageBody = messageBodySchema(MESSAGE_MAX_LENGTH)

export const meetupMessageSchema = z.object({
  body: messageBody
})

export type MeetupMessageInput = z.infer<typeof meetupMessageSchema>

// A traveler's meetup request to a local guide (/traveler/discover/[userId]): the dates of their
// trip and a first message. The meetup's date, time, place and language are agreed later in the
// chat (meetupProposalSchema). Dates are "YYYY-MM-DD" from the DatePicker, in the meetup's city.
// "Not in the past" is checked in requestMeetupAction, which knows the city's time zone.
export const meetupRequestSchema = z
  .object({
    availableFrom: z.iso.date('Pick the first day of your trip'),
    availableUntil: z.iso.date('Pick the last day of your trip'),
    body: messageBodySchema(REQUEST_MESSAGE_MAX_LENGTH)
  })
  // ISO dates can be compared as text.
  .refine((request) => request.availableFrom <= request.availableUntil, {
    path: ['availableUntil'],
    message: 'The last day must be on or after the first day of your trip'
  })

export type MeetupRequestInput = z.infer<typeof meetupRequestSchema>

// "Set meetup time" form in the chat: date, time, place and the language to practice, agreed
// together. Date and time are in the meetup's city; "in the future" and "a native language of one
// of the two people" are checked in proposeMeetupTimeAction.
export const meetupProposalSchema = z.object({
  languageCode: z.enum(LANGUAGE_CODES, 'Choose the language to practice'),
  date: z.iso.date('Pick a date'),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Pick a time'),
  meetingPoint: z
    .string()
    .trim()
    .min(1, 'Where will you meet? e.g. a café and its address')
    .max(MEETING_POINT_MAX_LENGTH, `Use up to ${MEETING_POINT_MAX_LENGTH} characters`)
})

export type MeetupProposalInput = z.infer<typeof meetupProposalSchema>

// Optional quick note a local guide can add when declining a request (L-08). It's only sent in
// the email to the traveler, not saved.
export const DECLINE_NOTES = [
  'Busy that day',
  'Not available this week',
  'Outside my area'
] as const

export const declineMeetupSchema = z.object({
  note: z.enum(DECLINE_NOTES).optional()
})

export const acceptMeetupTimeSchema = z.object({
  proposedAt: z.iso.datetime().transform((value) => new Date(value))
})
