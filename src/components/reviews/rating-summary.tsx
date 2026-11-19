import { Star } from 'lucide-react'

import { formatRating } from '@/lib/format'
import type { ReviewStats } from '@/lib/reviews'
import { cn } from '@/lib/utils'

// "★ 4.7 · 3 reviews", or "No reviews yet". Used on every screen that shows a rating.
export function RatingSummary({ stats, className }: { stats: ReviewStats; className?: string }) {
  if (stats.average === null) {
    return <span className={cn('text-sm text-muted-foreground', className)}>No reviews yet</span>
  }
  return (
    <span className={cn('flex items-center gap-1 text-sm', className)}>
      <Star aria-hidden className="size-4 fill-game-gold text-game-gold" />
      <span className="font-semibold">{formatRating(stats.average)}</span>
      <span className="text-muted-foreground">
        · {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
      </span>
    </span>
  )
}
