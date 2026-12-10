import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { CalendarDays, Check, MapPin, MessageCircle, Star } from 'lucide-react'

import { ConfirmActionButton } from '@/components/meetups/confirm-action-button'
import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { InfoRow } from '@/components/meetups/info-row'
import { MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { MeetupSteps } from '@/components/meetups/meetup-steps'
import { PersonSummary } from '@/components/meetups/person-summary'
import { ReviewPromptDialog } from '@/components/meetups/review-prompt-dialog'
import { MeetupReviews } from '@/components/reviews/meetup-reviews'
import { WeMetDialog } from '@/components/meetups/we-met-dialog'
import { Button } from '@/components/ui/button'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatMeetupTime, formatTravelerOrigin } from '@/lib/format'
import { canCancel, canChat, canMarkAsMet, getMeetupDetail, type MeetupDetail } from '@/lib/meetups'
import { canWriteReview, getMeetupReviews } from '@/lib/reviews'
import { requireLocalGuide } from '@/lib/session'
import { cn } from '@/lib/utils'
import { cancelMeetupAction, markMeetupAsMetAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Meetup · Local Buddies' }

// L-13 Meetup detail, L-13a–d (We met! / waiting / completed)
export default async function LocalMeetupDetailPage({ params }: PageProps<'/local/meetups/[id]'>) {
  const session = await requireLocalGuide()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'localGuide'
  })
  if (!meetup) notFound()
  // Not answered yet: it's still a request.
  if (meetup.status === 'PENDING') redirect(`/local/requests/${meetup.id}`)

  const travelerName = getDisplayName(meetup.traveler)
  const reviews = await getMeetupReviews(meetup.id, session.user.id)
  // "Write a review" shows once the guide pressed "We met!" and hasn't reviewed yet.
  const canReview = canWriteReview(meetup, 'localGuide') && !reviews.given
  const firstMessage = meetup.messages[0]?.body
  const isPast =
    meetup.status === 'COMPLETED' || meetup.status === 'REFUSED' || meetup.status === 'CANCELED'

  return (
    <FlowScreen
      title={`Meetup with ${travelerName}`}
      titleClassName="text-lg font-semibold"
      backHref={isPast ? '/local/meetups?tab=past' : '/local/meetups'}
    >
      <div className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-3 px-4 pt-4 pb-6">
        <section className="rounded-2xl border bg-card p-4">
          <PersonSummary
            name={travelerName}
            photoUrl={meetup.traveler.profile?.photoUrl ?? null}
            character={getAvatarCode(meetup.traveler.id, meetup.traveler.profile?.avatarCode)}
            subtitle={formatTravelerOrigin(meetup.traveler)}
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

        <MeetupSteps meetup={meetup} viewerRole="localGuide" otherName={travelerName} />

        {meetup.status === 'COMPLETED' || reviews.given || reviews.received ? (
          <MeetupReviews reviews={reviews} otherName={travelerName} />
        ) : null}
      </div>

      {canReview ? (
        <ReviewPromptDialog
          meetupId={meetup.id}
          otherName={travelerName}
          reviewHref={`/local/meetups/${meetup.id}/review`}
        />
      ) : null}

      <FlowActions>
        <MeetupActions meetup={meetup} travelerName={travelerName} canReview={canReview} />
      </FlowActions>
    </FlowScreen>
  )
}

function MeetupActions({
  meetup,
  travelerName,
  canReview
}: {
  meetup: MeetupDetail
  travelerName: string
  canReview: boolean
}) {
  const hint = getHint(meetup, travelerName, canReview)
  const chat = canChat(meetup.status) ? (
    <ChatButton meetupId={meetup.id} className="flex-1" />
  ) : null

  let main: React.ReactNode = null
  if (canReview) {
    // Confirmed "We met!": they can review right away, even before the traveler confirms.
    main = (
      <Button asChild variant="cta" size="xl" className="flex-1">
        <Link href={`/local/meetups/${meetup.id}/review`}>
          <Star className="size-5" />
          Write a review
        </Link>
      </Button>
    )
  } else if (meetup.status === 'SCHEDULED' && meetup.localGuideCompletedAt) {
    main = (
      <p className="flex flex-1 items-center justify-center gap-1.5 text-base font-bold text-status-success">
        <Check aria-hidden className="size-5" />
        You confirmed
      </p>
    )
  } else if (canMarkAsMet(meetup)) {
    main = (
      <WeMetDialog
        action={markMeetupAsMetAction.bind(null, meetup.id)}
        meetupId={meetup.id}
        otherName={travelerName}
        className="flex-1"
      />
    )
  }

  return (
    <>
      {hint ? (
        <p className="text-center text-xs font-medium text-muted-foreground">{hint}</p>
      ) : null}
      {chat || main ? (
        <div className="flex gap-2.5">
          {chat}
          {main}
        </div>
      ) : null}
      {canCancel(meetup, 'localGuide') ? (
        <ConfirmActionButton
          action={cancelMeetupAction.bind(null, meetup.id)}
          title="Cancel this meetup?"
          description={`This can't be undone. ${travelerName} will get an email.`}
          confirmLabel="Cancel meetup"
          className="text-destructive"
        >
          Cancel meetup
        </ConfirmActionButton>
      ) : null}
    </>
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
      <Link href={`/local/meetups/${meetupId}/chat`}>
        <MessageCircle className="size-5" />
        Chat
      </Link>
    </Button>
  )
}

function getHint(meetup: MeetupDetail, travelerName: string, canReview: boolean) {
  if (meetup.status === 'COMPLETED') {
    return canReview
      ? `Your meetup is complete! Share how it went with a review of ${travelerName}.`
      : 'Your meetup is complete!'
  }
  if (meetup.status === 'REFUSED') return 'You declined this request.'
  if (meetup.status === 'CANCELED') return 'This meetup was canceled.'
  if (meetup.status !== 'SCHEDULED' || !meetup.scheduledFor) return null
  if (meetup.localGuideCompletedAt) {
    return `You confirmed you met. Waiting for ${travelerName} to confirm too.`
  }
  if (!canMarkAsMet(meetup)) {
    return `You can confirm you met from ${formatMeetupTime(meetup.scheduledFor, meetup.location)}.`
  }
  return null
}
