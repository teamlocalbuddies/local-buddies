import { ReviewCard } from '@/components/reviews/review-card'
import type { getMeetupReviews } from '@/lib/reviews'

type MeetupReviewsProps = {
  reviews: Awaited<ReturnType<typeof getMeetupReviews>>
  otherName: string
}

// The two reviews of a meetup on its detail page: the one the user wrote and the one they got.
export function MeetupReviews({ reviews, otherName }: MeetupReviewsProps) {
  return (
    <section className="grid gap-3">
      <h2 className="text-xl font-bold">Reviews</h2>
      {reviews.given ? (
        <ReviewCard review={reviews.given} title={`Your review of ${otherName}`} />
      ) : (
        <p className="text-sm text-muted-foreground">You haven&apos;t reviewed {otherName} yet.</p>
      )}
      {reviews.received ? (
        <ReviewCard review={reviews.received} title={`${otherName}'s review of you`} />
      ) : (
        <p className="text-sm text-muted-foreground">{otherName} hasn&apos;t reviewed you yet.</p>
      )}
    </section>
  )
}
