import Link from 'next/link'
import { BadgeCheck, Star } from 'lucide-react'

import { BadgeIcon } from '@/components/discover/badge-icon'
import { InterestChips, LanguageChips } from '@/components/discover/profile-chips'
import { ProfilePhoto } from '@/components/profile/profile-photo'
import type { AvatarCode } from '@/lib/constants/avatars'
import type { BadgeTier } from '@/lib/constants/placeholder-guide'
import { formatRating } from '@/lib/format'

export type LocalGuideCardProps = {
  href: string
  name: string
  // UserProfile.photoUrl; the character is shown when it's null.
  photoUrl: string | null
  character: AvatarCode
  isVerified: boolean
  // Average of the reviews received as a local guide (null = no reviews yet).
  rating: number | null
  reviewCount: number
  badges: BadgeTier[]
  nativeLanguages: string[]
  learningLanguages: string[]
  interests: string[]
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
  nativeLanguages,
  learningLanguages,
  interests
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
        <div aria-label="Badges" className="flex">
          {badges.map((tier) => (
            <BadgeIcon
              key={tier}
              tier={tier}
              size="sm"
              className="-mr-1.5 ring-2 ring-card last:mr-0"
            />
          ))}
        </div>
      </div>

      <LanguageChips nativeLanguages={nativeLanguages} learningLanguages={learningLanguages} />
      <InterestChips interests={interests} />
    </Link>
  )
}
