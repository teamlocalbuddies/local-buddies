import Image from 'next/image'
import { Lock } from 'lucide-react'

import { BADGE_TIER_LABELS, type BadgeTier } from '@/lib/constants/badges'
import { cn } from '@/lib/utils'

const MEDAL_PIXELS = { sm: 24, lg: 44 } as const
const MEDAL_CLASSES = { sm: 'size-6', lg: 'size-11' } as const

type BadgeIconProps = {
  tier: BadgeTier
  size: 'sm' | 'lg'
  name?: string
}

export function BadgeIcon({ tier, size, name }: BadgeIconProps) {
  const pixels = MEDAL_PIXELS[size]

  return (
    <span
      role={name ? 'img' : undefined}
      aria-label={name ? `${name}, ${BADGE_TIER_LABELS[tier]}` : undefined}
      aria-hidden={name ? undefined : true}
      title={name ? `${name} · ${BADGE_TIER_LABELS[tier]}` : undefined}
      className={cn(
        'inline-grid shrink-0 place-items-center',
        MEDAL_CLASSES[size],
        tier === 'locked' && 'rounded-full bg-muted text-muted-foreground'
      )}
    >
      {tier === 'locked' ? (
        <Lock aria-hidden className={size === 'sm' ? 'size-3' : 'size-5'} />
      ) : (
        <Image
          src={`/badges/${tier}.png`}
          alt=""
          width={pixels}
          height={pixels}
          className="size-full object-contain"
        />
      )}
    </span>
  )
}
