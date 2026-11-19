import { redirect } from 'next/navigation'

import { FlowScreen } from '@/components/layout/flow-screen'
import { ReviewCard } from '@/components/reviews/review-card'
import { ReviewForm } from '@/components/reviews/review-form'
import { getDisplayName } from '@/lib/display-name'
import { getMeetupDetail, meetupPath, type MeetupRole } from '@/lib/meetups'
import { canWriteReview, getMeetupReviews } from '@/lib/reviews'
import { createReviewAction } from '@/server/actions/reviews'

type WriteReviewScreenProps = {
  meetupId: string
  viewerId: string
  viewerRole: MeetupRole
}

// T-19 / L-19 Write a review, shared by /traveler/meetups/[id]/review and
// /local/meetups/[id]/review. Shows the form, or the review if the user already wrote it.
export async function WriteReviewScreen({
  meetupId,
  viewerId,
  viewerRole
}: WriteReviewScreenProps) {
  const backHref = meetupPath(viewerRole, meetupId)
  const meetup = await getMeetupDetail({ meetupId, userId: viewerId, role: viewerRole })
  // Not their meetup, or they haven't confirmed they met yet: back to the meetup.
  if (!meetup || !canWriteReview(meetup, viewerRole)) redirect(backHref)

  const otherName = getDisplayName(viewerRole === 'traveler' ? meetup.localGuide : meetup.traveler)
  const { given } = await getMeetupReviews(meetup.id, viewerId)

  return (
    <FlowScreen title="Write a review" titleClassName="text-lg font-semibold" backHref={backHref}>
      <div className="mx-auto grid w-full max-w-2xl content-start gap-4 px-4 pt-4 pb-6">
        {given ? (
          <>
            <p className="text-sm text-muted-foreground">You already reviewed this meetup.</p>
            <ReviewCard review={given} title={`Your review of ${otherName}`} />
          </>
        ) : (
          <ReviewForm action={createReviewAction.bind(null, meetup.id)} otherName={otherName} />
        )}
      </div>
    </FlowScreen>
  )
}
