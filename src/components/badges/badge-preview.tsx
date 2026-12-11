import Link from 'next/link'

import { BadgeRulesDialog } from '@/components/badges/badge-rules-dialog'
import { BadgeIcon } from '@/components/discover/badge-icon'
import type { BadgeProgress } from '@/lib/constants/badges'

export function BadgePreview({ badges, href }: { badges: BadgeProgress[]; href?: string }) {
  return (
    <section className="grid gap-2.5 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-lg font-semibold">Badges</h2>
          <BadgeRulesDialog />
        </div>
        {href ? (
          <Link href={href} className="text-sm font-semibold text-primary hover:underline">
            See all
          </Link>
        ) : null}
      </div>
      {badges.length > 0 ? (
        <ul className="flex flex-wrap gap-2.5">
          {badges.map(({ badge, tier }) => (
            <li key={badge.code}>
              <BadgeIcon tier={tier} name={badge.name} size="lg" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-secondary-text">No badges to show.</p>
      )}
    </section>
  )
}
