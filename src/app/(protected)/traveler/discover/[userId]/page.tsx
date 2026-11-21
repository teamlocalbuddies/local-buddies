import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BadgeCheck } from 'lucide-react'

import { BadgeIcon } from '@/components/discover/badge-icon'
import { InterestChips, LanguageChips } from '@/components/discover/profile-chips'
import { RequestMeetupForm } from '@/components/discover/request-meetup-form'
import { FlowScreen } from '@/components/layout/flow-screen'
import { DesignImage } from '@/components/onboarding/design-image'
import { ReviewCard } from '@/components/reviews/review-card'
import { getLanguageName } from '@/lib/constants/languages'
import { getInterestLabels } from '@/lib/constants/profile-options'
import { getPlaceholderCharacter, PLACEHOLDER_GUIDE } from '@/lib/constants/placeholder-guide'
import { getDisplayName } from '@/lib/display-name'
import { formatRating } from '@/lib/format'
import { prisma } from '@/lib/prisma'
import { getReviewsReceived, getReviewStats } from '@/lib/reviews'
import { requireSession } from '@/lib/session'
import { todayIn } from '@/lib/time-zones'
import { requestMeetupAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Local profile · Local Buddies' }

const REVIEWS_PREVIEW_COUNT = 3

// T-13 Local profile, T-13a Confirm request (modal)
export default async function LocalProfilePage({
  params
}: PageProps<'/traveler/discover/[userId]'>) {
  const session = await requireSession()
  const { userId } = await params

  const [localGuide, myProfile, meetupCount, reviewStats, reviews] = await Promise.all([
    prisma.user.findFirst({
      // Only approved, active local guides can be found and contacted.
      where: {
        id: userId,
        localGuideStatus: 'APPROVED',
        status: 'ACTIVE',
        NOT: { id: session.user.id }
      },
      // Only public profile data — never select emails here.
      select: {
        id: true,
        name: true,
        profile: {
          select: {
            displayName: true,
            bio: true,
            nativeLanguageCodes: true,
            interestCodes: true,
            learningLanguageCodes: true,
            location: { select: { name: true, timeZone: true } }
          }
        }
      }
    }),
    prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      select: { learningLanguageCodes: true }
    }),
    // Meetups this person completed, as a local guide or as a traveler. Only the number is shown.
    prisma.meetup.count({
      where: {
        status: 'COMPLETED',
        OR: [{ localGuideId: userId }, { travelerId: userId }]
      }
    }),
    // Every review this person received (as a guide or as a traveler).
    getReviewStats(userId),
    getReviewsReceived(userId)
  ])
  if (!localGuide) notFound()

  const name = getDisplayName(localGuide)
  const profile = localGuide.profile
  // Practice one of the guide's native languages; preselect one the traveler is learning.
  const languageCodes = profile?.nativeLanguageCodes ?? []
  const defaultLanguageCode =
    languageCodes.find((code) => myProfile?.learningLanguageCodes.includes(code)) ??
    languageCodes[0]

  return (
    <FlowScreen title={name} titleClassName="text-lg font-semibold" backHref="/traveler/discover">
      <div className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-3 px-4 pt-4 pb-6">
        <section className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-5 text-center">
          <DesignImage name={getPlaceholderCharacter(localGuide.id)} size={96} />
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            {name}
            {PLACEHOLDER_GUIDE.isVerified ? (
              <BadgeCheck aria-label="Verified" className="size-5 fill-trust-verified text-card" />
            ) : null}
          </h1>
          {profile?.location ? (
            <p className="text-sm text-secondary-text">{profile.location.name}</p>
          ) : null}
          <dl className="flex w-full pt-2">
            <div className="flex flex-1 flex-col-reverse items-center">
              <dt className="text-xs font-medium text-muted-foreground">
                {reviewStats.count} {reviewStats.count === 1 ? 'review' : 'reviews'}
              </dt>
              <dd className="text-xl font-bold">
                {reviewStats.average === null ? 'New' : `★ ${formatRating(reviewStats.average)}`}
              </dd>
            </div>
            <div className="flex flex-1 flex-col-reverse items-center">
              <dt className="text-xs font-medium text-muted-foreground">Meetups</dt>
              <dd className="text-xl font-bold">{meetupCount}</dd>
            </div>
          </dl>
        </section>

        <section className="flex flex-col gap-2.5 rounded-2xl border bg-card p-4">
          <h2 className="text-sm font-semibold text-muted-foreground">Languages</h2>
          <LanguageChips
            nativeLanguages={languageCodes.map(getLanguageName)}
            learningLanguages={(profile?.learningLanguageCodes ?? []).map(getLanguageName)}
          />
          <h2 className="text-sm font-semibold text-muted-foreground">Interests</h2>
          <InterestChips interests={getInterestLabels(profile?.interestCodes ?? [])} />
          {profile?.bio ? (
            <>
              <h2 className="text-sm font-semibold text-muted-foreground">About</h2>
              <p className="text-sm">{profile.bio}</p>
            </>
          ) : null}
        </section>

        <section className="flex flex-col gap-2.5 rounded-2xl border bg-card p-4">
          <SectionHeader title="Badges" href={`/traveler/discover/${localGuide.id}/badges`} />
          <div className="flex flex-wrap gap-2.5">
            {PLACEHOLDER_GUIDE.profileBadges.map((tier, index) => (
              <BadgeIcon key={`${tier}-${index}`} tier={tier} size="lg" />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-2.5 rounded-2xl border bg-card p-4">
          <SectionHeader
            title={`Reviews (${reviewStats.count})`}
            href={`/traveler/discover/${localGuide.id}/reviews`}
          />
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">{name} has no reviews yet.</p>
          ) : (
            // The newest few; "See all" opens every review.
            <ul className="grid gap-2.5">
              {reviews.slice(0, REVIEWS_PREVIEW_COUNT).map((review) => (
                <li key={review.id}>
                  <ReviewCard review={review} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {profile?.location && languageCodes.length > 0 ? (
        <RequestMeetupForm
          action={requestMeetupAction.bind(null, localGuide.id)}
          guideName={name}
          languages={languageCodes.map((code) => ({ code, name: getLanguageName(code) }))}
          defaultLanguageCode={defaultLanguageCode}
          today={todayIn(profile.location.timeZone)}
        />
      ) : (
        <p className="border-t bg-card px-4 py-4 text-sm text-muted-foreground">
          This local guide hasn&apos;t finished their profile, so they can&apos;t receive requests
          yet.
        </p>
      )}
    </FlowScreen>
  )
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center">
      <h2 className="flex-1 text-lg font-semibold">{title}</h2>
      <Link href={href} className="text-sm font-semibold text-primary hover:underline">
        See all
      </Link>
    </div>
  )
}
