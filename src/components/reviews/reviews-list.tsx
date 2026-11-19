import { RatingSummary } from '@/components/reviews/rating-summary'
import { ReviewCard } from '@/components/reviews/review-card'
import type { ReviewItem, ReviewStats } from '@/lib/reviews'

type ReviewsListProps = {
  stats: ReviewStats
  reviews: ReviewItem[]
  emptyText: string
}

// Average, count and every review. Used by /local/reviews, /traveler/reviews,
// /traveler/discover/[userId]/reviews and /local/requests/[id]/reviews.
export function ReviewsList({ stats, reviews, emptyText }: ReviewsListProps) {
  return (
    <div className="grid gap-3">
      <RatingSummary stats={stats} className="text-base" />
      {reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="grid gap-3">
          {reviews.map((review) => (
            <li key={review.id}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
