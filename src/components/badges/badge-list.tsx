import { BadgeIcon } from '@/components/discover/badge-icon'
import { BADGE_TIER_LABELS, type BadgeProgress } from '@/lib/constants/badges'
import { cn } from '@/lib/utils'

export function BadgeList({ badges }: { badges: BadgeProgress[] }) {
  if (badges.length === 0) return <p className="text-sm text-secondary-text">No badges to show.</p>

  return (
    <ul className="grid gap-3">
      {badges.map(({ badge, tier, value, next }) => {
        const target = next?.target ?? value
        const progressLabel = next
          ? `${value} of ${target}${badge.code === 'accountMonths' ? ' months' : ''} toward ${BADGE_TIER_LABELS[next.tier]}`
          : 'Highest tier reached'

        return (
          <li
            key={badge.code}
            className={cn(
              'grid gap-3 rounded-2xl border bg-card p-4',
              tier === 'locked' && 'bg-muted/40'
            )}
          >
            <div className="flex items-start gap-3">
              <BadgeIcon tier={tier} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <h2 className="text-lg font-semibold">{badge.name}</h2>
                  <span className="text-sm font-semibold text-secondary-text">
                    {BADGE_TIER_LABELS[tier]}
                  </span>
                </div>
                <p className="text-sm text-secondary-text">{badge.description}</p>
              </div>
            </div>
            <div className="grid gap-1.5">
              <div
                role="progressbar"
                aria-label={`${badge.name} progress`}
                aria-valuemin={0}
                aria-valuemax={target}
                aria-valuenow={Math.min(value, target)}
                aria-valuetext={progressLabel}
                className="h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(Math.min(value, target) / target) * 100}%` }}
                />
              </div>
              <p className="text-sm text-secondary-text">{progressLabel}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
