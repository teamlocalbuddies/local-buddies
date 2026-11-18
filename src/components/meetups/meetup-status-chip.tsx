import type { MeetupStatus } from '@/generated/prisma/client'
import { isExpiredRequest } from '@/lib/meetups'
import { cn } from '@/lib/utils'

export type ChipTone = 'success' | 'info' | 'warning' | 'muted'

const CHIP_TONES: Record<ChipTone, string> = {
  success: 'bg-status-success/12 text-status-success',
  info: 'bg-status-info/12 text-status-info',
  warning: 'bg-cta-subtle text-cta-text',
  muted: 'bg-muted text-secondary-text'
}

export function Chip({
  tone,
  className,
  children
}: {
  tone: ChipTone
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium',
        CHIP_TONES[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

const STATUS_CHIPS: Record<MeetupStatus, { label: string; tone: ChipTone }> = {
  PENDING: { label: 'Pending', tone: 'warning' },
  IN_TALKS: { label: 'Accepted', tone: 'info' },
  SCHEDULED: { label: 'Scheduled', tone: 'success' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  REFUSED: { label: 'Declined', tone: 'muted' },
  CANCELED: { label: 'Canceled', tone: 'muted' }
}

export function MeetupStatusChip({
  meetup,
  className
}: {
  meetup: {
    status: MeetupStatus
    availableUntil: Date
    location: { timeZone: string }
    travelerCompletedAt?: Date | null
    localGuideCompletedAt?: Date | null
  }
  className?: string
}) {
  // One person pressed "We met!" and the other hasn't yet.
  const isConfirming =
    meetup.status === 'SCHEDULED' &&
    Boolean(meetup.travelerCompletedAt || meetup.localGuideCompletedAt)
  const chip = isExpiredRequest(meetup)
    ? { label: 'Expired', tone: 'muted' as const }
    : isConfirming
      ? { label: 'Confirming', tone: 'warning' as const }
      : STATUS_CHIPS[meetup.status]
  return (
    <Chip tone={chip.tone} className={className}>
      {chip.label}
    </Chip>
  )
}
