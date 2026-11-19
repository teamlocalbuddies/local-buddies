import Link from 'next/link'

import { RatingSummary } from '@/components/reviews/rating-summary'
import { Button } from '@/components/ui/button'
import type { Mode } from '@/lib/constants/modes'
import { getReviewStats } from '@/lib/reviews'

// "My profile": the user's average rating and number of reviews received, with a link to read
// them in the current mode (/traveler/reviews or /local/reviews, which show the same reviews).
export async function ProfileReviewsCard({ userId, mode }: { userId: string; mode: Mode }) {
  const stats = await getReviewStats(userId)
  const href = mode === 'local' ? '/local/reviews' : '/traveler/reviews'

  return (
    <section className="flex items-center gap-3 rounded-2xl border bg-card p-4">
      <div className="grid flex-1 gap-0.5">
        <h2 className="text-lg font-semibold">My reviews</h2>
        <RatingSummary stats={stats} />
      </div>
      <Button asChild variant="outline">
        <Link href={href}>See reviews</Link>
      </Button>
    </section>
  )
}
