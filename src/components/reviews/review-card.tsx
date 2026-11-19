import { Stars } from '@/components/reviews/stars'
import { getCountryName } from '@/lib/constants/countries'
import { getDisplayName } from '@/lib/display-name'
import { formatDate } from '@/lib/format'
import type { ReviewItem } from '@/lib/reviews'

type ReviewCardProps = {
  review: Pick<ReviewItem, 'rating' | 'comment' | 'createdAt' | 'author'>
  // Replaces "Name · Country" in the header, e.g. "Your review".
  title?: string
}

// One review: who wrote it, when, the stars and the comment. Server Component (country names).
export function ReviewCard({ review, title }: ReviewCardProps) {
  const nationality = review.author.profile?.nationalityCode
  return (
    <article className="grid gap-1.5 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">
          {title ??
            [getDisplayName(review.author), nationality ? getCountryName(nationality) : null]
              .filter(Boolean)
              .join(' · ')}
        </p>
        <Stars rating={review.rating} />
      </div>
      {review.comment ? <p className="text-sm whitespace-pre-line">{review.comment}</p> : null}
      <p className="text-xs font-medium text-muted-foreground">{formatDate(review.createdAt)}</p>
    </article>
  )
}
