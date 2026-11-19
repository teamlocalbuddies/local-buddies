import { Star } from 'lucide-react'

import { cn } from '@/lib/utils'

// Read-only stars, e.g. ★★★★☆ for 4. Rounds averages to the nearest star.
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const filled = Math.round(rating)
  return (
    <span aria-label={`${rating} out of 5 stars`} className={cn('flex', className)}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          aria-hidden
          className={cn(
            'size-4',
            index < filled ? 'fill-game-gold text-game-gold' : 'text-muted-foreground'
          )}
        />
      ))}
    </span>
  )
}
