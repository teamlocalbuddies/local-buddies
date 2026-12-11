'use client'

import { CircleHelp } from 'lucide-react'

import { BadgeIcon } from '@/components/discover/badge-icon'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { BADGE_TIER_LABELS, BADGE_TIERS, BADGES } from '@/lib/constants/badges'

const ROLE_LABELS = { localGuide: 'Local guide', traveler: 'Traveler', both: 'Both' } as const

const UNIT_LABELS = {
  localMeetups: 'meetups',
  travelerMeetups: 'meetups',
  travelerCountries: 'countries',
  hostedNationalities: 'nationalities',
  accountMonths: '',
  practiceLanguages: 'languages'
} as const

const RULES = [
  'A meetup counts once both of you have pressed "We met!".',
  'Badges are counted automatically. There is nothing to claim.',
  'Until you reach Bronze, a badge stays locked.',
  'Each country, nationality or language counts once, however many meetups you have there.',
  'Everyone can see all badges.'
]

type BadgeCode = (typeof BADGES)[number]['code']

// The count needed for a tier, up to the one before the next tier. The last tier has no end.
function formatRange(code: BadgeCode, from: number, next: number | undefined) {
  if (code === 'accountMonths') {
    const unit = from >= 12 ? 12 : 1
    const start = from / unit
    const end = next === undefined ? undefined : next / unit - 1
    const label = unit === 12 ? (end === undefined || end > 1 ? 'years' : 'year') : 'months'
    if (end === undefined) return `${start}+ ${label}`
    return start === end ? `${start} ${label}` : `${start}–${end} ${label}`
  }

  const label = UNIT_LABELS[code]
  if (next === undefined) return `${from}+ ${label}`
  return from === next - 1 ? `${from} ${label}` : `${from}–${next - 1} ${label}`
}

export function BadgeRulesDialog() {
  return (
    <Dialog>
      <DialogTrigger
        aria-label="How badges work"
        className="rounded-full text-secondary-text outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <CircleHelp aria-hidden className="size-5" />
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-10rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">How badges work</DialogTitle>
          <DialogDescription>
            Badges reward meeting people in person. There are six badges with five tiers each.
          </DialogDescription>
        </DialogHeader>

        <section className="grid gap-2">
          <h3 className="text-sm font-semibold">The basics</h3>
          <ul className="grid list-disc gap-1 pl-5 text-sm text-secondary-text">
            {RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </section>

        <section className="grid gap-3">
          <h3 className="text-sm font-semibold">Tiers for each badge</h3>
          {BADGES.map((badge) => (
            <div key={badge.code} className="grid gap-2 rounded-xl border bg-card p-3">
              <div className="grid gap-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-base font-semibold">{badge.name}</h4>
                  <span className="text-xs font-medium text-secondary-text">
                    {ROLE_LABELS[badge.eligibleRole]}
                  </span>
                </div>
                <p className="text-sm text-secondary-text">{badge.description}</p>
              </div>
              <ul className="grid gap-1.5">
                {BADGE_TIERS.map((tier, index) => (
                  <li key={tier} className="flex items-center gap-2 text-sm">
                    <BadgeIcon tier={tier} size="sm" />
                    <span className="flex-1 font-semibold">{BADGE_TIER_LABELS[tier]}</span>
                    <span className="text-secondary-text">
                      {formatRange(
                        badge.code,
                        badge.thresholds[index],
                        badge.thresholds[index + 1]
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </DialogContent>
    </Dialog>
  )
}
