import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarDays, MapPin, MessageCircle } from 'lucide-react'

import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { MeetAgainButton } from '@/components/meetups/meet-again-button'
import { MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { MeetupSteps } from '@/components/meetups/meetup-steps'
import { PersonSummary } from '@/components/meetups/person-summary'
import { Button } from '@/components/ui/button'
import { getPlaceholderCharacter } from '@/lib/constants/placeholder-guide'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatMeetupTime } from '@/lib/format'
import {
  canCancel,
  canChat,
  canMarkAsMet,
  getMeetupDetail,
  isExpiredRequest,
  type MeetupDetail
} from '@/lib/meetups'
import { requireSession } from '@/lib/session'
import { cn } from '@/lib/utils'
import { cancelMeetupAction, markMeetupAsMetAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Meetup · Local Buddies' }

// T-18 Meetup detail, T-20a / T-20b Past meetup
export default async function TravelerMeetupDetailPage({
  params
}: PageProps<'/traveler/meetups/[id]'>) {
  const session = await requireSession()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'traveler'
  })
  if (!meetup) notFound()

  const guideName = getDisplayName(meetup.localGuide)
  const firstMessage = meetup.messages[0]?.body
  const isPast =
    meetup.status === 'COMPLETED' ||
    meetup.status === 'REFUSED' ||
    meetup.status === 'CANCELED' ||
    isExpiredRequest(meetup)

  return (
    <FlowScreen
      title={`Meetup with ${guideName}`}
      titleClassName="text-lg font-semibold"
      backHref={isPast ? '/traveler/meetups?tab=past' : '/traveler/meetups'}
    >
      <div className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-3 px-4 pt-4 pb-6">
        <section className="rounded-2xl border bg-card p-4">
          <PersonSummary
            name={guideName}
            character={getPlaceholderCharacter(meetup.localGuide.id)}
            subtitle={meetup.location.name}
            aside={<MeetupStatusChip meetup={meetup} />}
          />
        </section>

        <section className="grid gap-3 rounded-2xl border bg-card p-4 text-sm">
          <InfoRow icon={CalendarDays}>
            {meetup.scheduledFor
              ? formatMeetupTime(meetup.scheduledFor, meetup.location)
              : `Available ${formatDateRange(meetup.availableFrom, meetup.availableUntil)}`}
          </InfoRow>
          {meetup.meetingPoint ? <InfoRow icon={MapPin}>{meetup.meetingPoint}</InfoRow> : null}
          {firstMessage ? (
            <InfoRow icon={MessageCircle} muted>
              “{firstMessage}”
            </InfoRow>
          ) : null}
        </section>

        <MeetupSteps meetup={meetup} viewerRole="traveler" otherName={guideName} />
      </div>

      <FlowActions>
        {isPast ? (
          <>
            <p className="text-center text-xs font-medium text-muted-foreground">
              {meetup.status === 'COMPLETED'
                ? `Want to meet ${guideName} again? Send a new request.`
                : `You can send ${guideName} a new request.`}
            </p>
            <div className="flex gap-2.5">
              {canChat(meetup.status) ? (
                <ChatButton meetupId={meetup.id} className="flex-1" />
              ) : null}
              <MeetAgainButton localGuideId={meetup.localGuide.id} size="lg" className="flex-1" />
            </div>
          </>
        ) : (
          <>
            <MeetupActions meetup={meetup} guideName={guideName} />
            <ChatButton meetupId={meetup.id} />
          </>
        )}
      </FlowActions>
    </FlowScreen>
  )
}

function ChatButton({ meetupId, className }: { meetupId: string; className?: string }) {
  return (
    <Button
      asChild
      variant="outline"
      size="xl"
      className={cn('border-2 border-primary text-primary', className)}
    >
      <Link href={`/traveler/meetups/${meetupId}/chat`}>
        <MessageCircle className="size-5" />
        Chat
      </Link>
    </Button>
  )
}

function InfoRow({
  icon: Icon,
  muted,
  children
}: {
  icon: typeof CalendarDays
  muted?: boolean
  children: React.ReactNode
}) {
  return (
    <p className="flex items-start gap-2.5">
      <Icon aria-hidden className="mt-px size-4.5 shrink-0 text-secondary-text" />
      <span className={muted ? 'text-secondary-text' : undefined}>{children}</span>
    </p>
  )
}

function MeetupActions({ meetup, guideName }: { meetup: MeetupDetail; guideName: string }) {
  const hint = getHint(meetup, guideName)

  return (
    <>
      {hint ? (
        <p className="text-center text-xs font-medium text-muted-foreground">{hint}</p>
      ) : null}
      {canMarkAsMet(meetup) && !meetup.travelerCompletedAt ? (
        <form action={markMeetupAsMetAction.bind(null, meetup.id)} className="grid">
          <Button type="submit" variant="cta" size="xl">
            We met!
          </Button>
        </form>
      ) : null}
      {canCancel(meetup, 'traveler') ? (
        <form action={cancelMeetupAction.bind(null, meetup.id)} className="grid">
          <Button type="submit" variant="ghost" className="text-destructive">
            {meetup.status === 'PENDING' ? 'Cancel request' : 'Cancel meetup'}
          </Button>
        </form>
      ) : null}
    </>
  )
}

function getHint(meetup: MeetupDetail, guideName: string) {
  if (meetup.status !== 'SCHEDULED' || !meetup.scheduledFor) return null
  if (meetup.travelerCompletedAt) {
    return `You confirmed you met. Waiting for ${guideName} to confirm too.`
  }
  if (!canMarkAsMet(meetup)) {
    return `You can confirm you met after ${formatMeetupTime(meetup.scheduledFor, meetup.location)}.`
  }
  return null
}
