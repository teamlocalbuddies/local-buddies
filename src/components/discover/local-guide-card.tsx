import Link from 'next/link'
import { BadgeCheck, Star } from 'lucide-react'

import { BadgeIcon } from '@/components/discover/badge-icon'
import { InterestChips, LanguageChips } from '@/components/discover/profile-chips'
import { ProfilePhoto } from '@/components/profile/profile-photo'
import type { AvatarCode } from '@/lib/constants/avatars'
import type { BadgeProgress } from '@/lib/constants/badges'
import { formatRating } from '@/lib/format'

export type LocalGuideCardProps = {
  href: string
  name: string
  // UserProfile.photoUrl; the character is shown when it's null.
  photoUrl: string | null
  character: AvatarCode
  isVerified: boolean
  // Average of all reviews received (null = no reviews yet).
  rating: number | null
  reviewCount: number
  badges: BadgeProgress[]
  // Only the languages the guide is learning: travelers look for a guide who wants to practice
  // their language. Native languages are on the guide's profile page.
  learningLanguages: string[]
  interests: string[]
  specialty?: string | null
}

export function LocalGuideCard({
  href,
  name,
  photoUrl,
  character,
  isVerified,
  rating,
  reviewCount,
  badges,
  learningLanguages,
  interests,
  specialty
}: LocalGuideCardProps) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-3 rounded-2xl border bg-card p-4 outline-none hover:bg-primary-subtle focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div className="flex items-center gap-3">
        <ProfilePhoto photoUrl={photoUrl} character={character} size={56} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-lg font-semibold">{name}</span>
            {isVerified ? (
              <BadgeCheck
                aria-label="Verified"
                className="size-4 shrink-0 fill-trust-verified text-card"
              />
            ) : null}
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-secondary-text">
            <Star aria-hidden className="size-3.5 fill-game-gold text-game-gold" />
            {rating === null ? 'New' : `${formatRating(rating)} (${reviewCount})`}
          </span>
        </div>
        {badges.length > 0 ? (
          <div className="flex gap-0.5">
            {badges.map(({ badge, tier }) => (
              <BadgeIcon key={badge.code} tier={tier} name={badge.name} size="sm" />
            ))}
          </div>
        ) : null}
      </div>

      {specialty ? <p className="truncate text-sm text-muted-foreground">{specialty}</p> : null}
      {learningLanguages.length > 0 ? (
        <LanguageChips nativeLanguages={[]} learningLanguages={learningLanguages} />
      ) : null}
      <InterestChips interests={interests} />
    </Link>
  )
}
