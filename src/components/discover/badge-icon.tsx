import { Lock, Star } from 'lucide-react'

import type { BadgeTier } from '@/lib/constants/placeholder-guide'
import { cn } from '@/lib/utils'

const BADGE_STYLES: Record<BadgeTier, string> = {
  gold: 'bg-game-gold text-card',
  silver: 'bg-game-silver text-card',
  bronze: 'bg-game-bronze text-card',
  locked: 'bg-muted text-muted-foreground'
}

type BadgeIconProps = {
  tier: BadgeTier
  size: 'sm' | 'lg'
  className?: string
}

export function BadgeIcon({ tier, size, className }: BadgeIconProps) {
  const Icon = tier === 'locked' ? Lock : Star
  return (
    <span
      aria-label={`${tier} badge`}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full',
        size === 'sm' ? 'size-6' : 'size-10',
        BADGE_STYLES[tier],
        className
      )}
    >
      <Icon
        aria-hidden
        className={cn(size === 'sm' ? 'size-3' : 'size-5', tier !== 'locked' && 'fill-current')}
      />
    </span>
  )
}
