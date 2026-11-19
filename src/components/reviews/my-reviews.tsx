import { ReviewsList } from '@/components/reviews/reviews-list'
import { getReviewsReceived, getReviewStats } from '@/lib/reviews'

// L-15 / T-25 Reviews received: average, count and every review the user got (in both modes).
export async function MyReviews({ userId }: { userId: string }) {
  const [stats, reviews] = await Promise.all([getReviewStats(userId), getReviewsReceived(userId)])

  return (
    <>
      <h1 className="text-2xl font-bold">My reviews</h1>
      <ReviewsList
        stats={stats}
        reviews={reviews}
        emptyText="No reviews yet. They show up here after your meetups."
      />
    </>
  )
}
