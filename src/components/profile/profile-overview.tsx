import Link from 'next/link'
import { BadgeCheck, ChevronRight, LogOut, MapPin, Pencil } from 'lucide-react'

import { BadgeIcon } from '@/components/discover/badge-icon'
import { InterestChips, LanguageChips } from '@/components/discover/profile-chips'
import { SwitchModeButton } from '@/components/layout/switch-mode-button'
import { DesignImage } from '@/components/onboarding/design-image'
import { ModeToggle } from '@/components/profile/mode-toggle'
import { SavedToast } from '@/components/profile/saved-toast'
import { RatingSummary } from '@/components/reviews/rating-summary'
import { getCountryName } from '@/lib/constants/countries'
import { getLanguageName } from '@/lib/constants/languages'
import type { Mode } from '@/lib/constants/modes'
import { getPlaceholderCharacter, PLACEHOLDER_GUIDE } from '@/lib/constants/placeholder-guide'
import { getInterestLabels } from '@/lib/constants/profile-options'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { getLatestReviewWithComment, getReviewStats } from '@/lib/reviews'
import { logoutAction } from '@/server/actions/auth'

type ProfileOverviewProps = {
  userId: string
  mode: Mode
  saved: boolean
}

// T-24 / L-17 My profile. Avatar and badges are hardcoded for now.
export async function ProfileOverview({ userId, mode, saved }: ProfileOverviewProps) {
  const [user, reviewStats, latestReview] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        name: true,
        localGuideStatus: true,
        profile: {
          select: {
            displayName: true,
            nationalityCode: true,
            nativeLanguageCodes: true,
            learningLanguageCodes: true,
            interestCodes: true,
            location: { select: { name: true } }
          }
        }
      }
    }),
    getReviewStats(userId),
    getLatestReviewWithComment(userId)
  ])
  const profile = user.profile
  const local = mode === 'local'

  return (
    <div className="grid gap-3">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Profile</h1>
        <SwitchModeButton to={local ? 'traveler' : 'local'} />
      </header>

      {saved ? <SavedToast message="Profile saved" /> : null}

      <section className="flex items-center gap-3.5 rounded-2xl border bg-card p-4">
        <div className="flex flex-col items-center gap-1.5">
          <DesignImage name={getPlaceholderCharacter(userId)} size={72} />
          <Link href="/avatar" className="flex items-center gap-1 text-xs font-medium text-primary">
            <Pencil aria-hidden className="size-3" />
            Edit avatar
          </Link>
        </div>
        <div className="grid min-w-0 gap-1">
          <p className="truncate text-xl font-bold">{getDisplayName(user)}</p>
          <p className="text-xs font-medium text-secondary-text">
            {profile ? `${getCountryName(profile.nationalityCode)} · ` : ''}
            {local ? 'Local' : 'Traveler'}
          </p>
          {user.localGuideStatus === 'APPROVED' ? (
            <span className="flex w-fit items-center gap-1 rounded-full bg-trust-verified/12 px-2.5 py-1 text-xs font-medium text-trust-verified">
              <BadgeCheck aria-hidden className="size-3.5 fill-trust-verified text-card" />
              Verified
            </span>
          ) : null}
        </div>
      </section>

      <ModeToggle current={mode} />

      {local ? (
        <section className="grid gap-2 rounded-2xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your area</h2>
            <Link href="/local/profile/area" className="text-sm font-semibold text-primary">
              Edit
            </Link>
          </div>
          <p className="flex items-center gap-2 text-sm">
            <MapPin aria-hidden className="size-4 text-muted-foreground" />
            {profile?.location?.name ?? 'Not set yet'}
          </p>
        </section>
      ) : null}

      {profile ? (
        <section className="grid gap-2.5 rounded-2xl border bg-card p-4">
          <h2 className="text-sm font-semibold text-muted-foreground">Languages</h2>
          <LanguageChips
            nativeLanguages={profile.nativeLanguageCodes.map(getLanguageName)}
            learningLanguages={profile.learningLanguageCodes.map(getLanguageName)}
          />
          <h2 className="text-sm font-semibold text-muted-foreground">Interests</h2>
          <InterestChips interests={getInterestLabels(profile.interestCodes)} />
        </section>
      ) : null}

      <section className="grid gap-2.5 rounded-2xl border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Badges</h2>
          <Link href="/badges" className="text-sm font-semibold text-primary">
            See all
          </Link>
        </div>
        <div className="flex gap-2.5">
          {PLACEHOLDER_GUIDE.profileBadges.map((tier, index) => (
            <BadgeIcon key={index} tier={tier} size="lg" />
          ))}
        </div>
      </section>

      <Link
        href={local ? '/local/reviews' : '/traveler/reviews'}
        className="grid gap-2 rounded-2xl border bg-card p-4"
      >
        <div className="flex items-center gap-2">
          <h2 className="flex-1 text-lg font-semibold">{local ? 'Reviews' : 'Reviews received'}</h2>
          <RatingSummary stats={reviewStats} />
        </div>
        {latestReview ? (
          <p className="line-clamp-2 text-sm text-secondary-text">
            &ldquo;{latestReview.comment}&rdquo; — {getDisplayName(latestReview.author)}
          </p>
        ) : null}
      </Link>

      <section className="grid rounded-2xl border bg-card px-4 py-1">
        <Link href="/profile/edit" className="flex items-center gap-3 py-3 text-base">
          <Pencil aria-hidden className="size-4.5" />
          <span className="flex-1">Edit profile</span>
          <ChevronRight aria-hidden className="size-4.5 text-muted-foreground" />
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 py-3 text-base text-destructive"
          >
            <LogOut aria-hidden className="size-4.5" />
            Log out
          </button>
        </form>
      </section>
    </div>
  )
}
