import type { MeetupStatus } from '@/generated/prisma/client'

// How every screen words the meetup statuses (see "Meetup lifecycle" in AGENTS.md).
export const MEETUP_STATUS_LABELS: Record<MeetupStatus, string> = {
  PENDING: 'Waiting for an answer',
  IN_TALKS: 'Chatting to agree on a time',
  SCHEDULED: 'Scheduled',
  REFUSED: 'Declined',
  CANCELED: 'Canceled',
  COMPLETED: 'Completed'
}
