import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarDays, Check, MapPin, MessageCircle, Star } from 'lucide-react'

import { ConfirmActionButton } from '@/components/meetups/confirm-action-button'
import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { InfoRow } from '@/components/meetups/info-row'
import { MeetAgainButton } from '@/components/meetups/meet-again-button'
import { MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { MeetupSteps } from '@/components/meetups/meetup-steps'
import { PersonSummary } from '@/components/meetups/person-summary'
import { ReviewPromptDialog } from '@/components/meetups/review-prompt-dialog'
import { MeetupReviews } from '@/components/reviews/meetup-reviews'
import { WeMetDialog } from '@/components/meetups/we-met-dialog'
import { Button } from '@/components/ui/button'
import { getAvatarCode } from '@/lib/constants/avatars'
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
import { canWriteReview, getMeetupReviews } from '@/lib/reviews'
import { requireSession } from '@/lib/session'
import { cn } from '@/lib/utils'
import { cancelMeetupAction, markMeetupAsMetAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Meetup · Local Buddies' }

// T-18 Meetup detail, T-18a–e (We met! / waiting / completed / review prompt), T-20a Past meetup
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
  const reviews = await getMeetupReviews(meetup.id, session.user.id)
  // "Write a review" shows once the traveler pressed "We met!" and hasn't reviewed yet.
  const canReview = canWriteReview(meetup, 'traveler') && !reviews.given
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
            photoUrl={meetup.localGuide.profile?.photoUrl ?? null}
            character={getAvatarCode(meetup.localGuide.id, meetup.localGuide.profile?.avatarCode)}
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

        {meetup.status === 'COMPLETED' || reviews.given || reviews.received ? (
          <MeetupReviews reviews={reviews} otherName={guideName} />
        ) : null}
      </div>

      {canReview ? (
        <ReviewPromptDialog
          meetupId={meetup.id}
          otherName={guideName}
          reviewHref={`/traveler/meetups/${meetup.id}/review`}
        />
      ) : null}

      <FlowActions>
        {isPast ? (
          <>
            <p className="text-center text-xs font-medium text-muted-foreground">
              {canReview
                ? `Your meetup is complete! Share how it went with a review of ${guideName}.`
                : meetup.status === 'COMPLETED'
                  ? `Your meetup is complete! You can meet ${guideName} again.`
                  : `You can send ${guideName} a new request.`}
            </p>
            <div className="flex gap-2.5">
              {canChat(meetup.status) ? (
                <ChatButton meetupId={meetup.id} className="flex-1" />
              ) : null}
              {canReview ? (
                <WriteReviewButton meetupId={meetup.id} />
              ) : (
                <MeetAgainButton localGuideId={meetup.localGuide.id} size="lg" className="flex-1" />
              )}
            </div>
          </>
        ) : (
          <MeetupActions meetup={meetup} guideName={guideName} canReview={canReview} />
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

function WriteReviewButton({ meetupId }: { meetupId: string }) {
  return (
    <Button asChild variant="cta" size="xl" className="flex-1">
      <Link href={`/traveler/meetups/${meetupId}/review`}>
        <Star className="size-5" />
        Write a review
      </Link>
    </Button>
  )
}

function MeetupActions({
  meetup,
  guideName,
  canReview
}: {
  meetup: MeetupDetail
  guideName: string
  canReview: boolean
}) {
  const hint = getHint(meetup, guideName)

  return (
    <>
      {hint ? (
        <p className="text-center text-xs font-medium text-muted-foreground">{hint}</p>
      ) : null}
      <div className="flex gap-2.5">
        <ChatButton meetupId={meetup.id} className="flex-1" />
        {canReview ? (
          // Confirmed "We met!": they can review right away, even before the guide confirms.
          <WriteReviewButton meetupId={meetup.id} />
        ) : meetup.status === 'SCHEDULED' && meetup.travelerCompletedAt ? (
          <p className="flex flex-1 items-center justify-center gap-1.5 text-base font-bold text-status-success">
            <Check aria-hidden className="size-5" />
            You confirmed
          </p>
        ) : canMarkAsMet(meetup) ? (
          <WeMetDialog
            action={markMeetupAsMetAction.bind(null, meetup.id)}
            meetupId={meetup.id}
            otherName={guideName}
            className="flex-1"
          />
        ) : null}
      </div>
      {canCancel(meetup, 'traveler') ? (
        <ConfirmActionButton
          action={cancelMeetupAction.bind(null, meetup.id)}
          title={meetup.status === 'PENDING' ? 'Cancel this request?' : 'Cancel this meetup?'}
          description={`This can't be undone. ${guideName} will get an email.`}
          confirmLabel={meetup.status === 'PENDING' ? 'Cancel request' : 'Cancel meetup'}
          className="text-destructive"
        >
          {meetup.status === 'PENDING' ? 'Cancel request' : 'Cancel meetup'}
        </ConfirmActionButton>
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
