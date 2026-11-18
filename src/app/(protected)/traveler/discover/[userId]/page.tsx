import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BadgeCheck, Star } from 'lucide-react'

import { BadgeIcon } from '@/components/discover/badge-icon'
import { InterestChips, LanguageChips } from '@/components/discover/profile-chips'
import { RequestMeetupForm } from '@/components/discover/request-meetup-form'
import { FlowScreen } from '@/components/layout/flow-screen'
import { DesignImage } from '@/components/onboarding/design-image'
import { getLanguageName } from '@/lib/constants/languages'
import { getPlaceholderCharacter, PLACEHOLDER_GUIDE } from '@/lib/constants/placeholder-guide'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'
import { todayIn } from '@/lib/time-zones'
import { requestMeetupAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Local profile · Local Buddies' }

// T-13 Local profile, T-13a Confirm request (modal)
export default async function LocalProfilePage({
  params
}: PageProps<'/traveler/discover/[userId]'>) {
  const session = await requireSession()
  const { userId } = await params

  const [localGuide, myProfile, meetupCount] = await Promise.all([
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
    })
  ])
  if (!localGuide) notFound()

  const name = getDisplayName(localGuide)
  const profile = localGuide.profile
  // Practice one of the guide's native languages; preselect one the traveler is learning.
  const languageCodes = profile?.nativeLanguageCodes ?? []
  const defaultLanguageCode =
    languageCodes.find((code) => myProfile?.learningLanguageCodes.includes(code)) ??
    languageCodes[0]
  const { review } = PLACEHOLDER_GUIDE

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
              <dt className="text-xs font-medium text-muted-foreground">Rating</dt>
              <dd className="text-xl font-bold">{PLACEHOLDER_GUIDE.rating.toFixed(1)}</dd>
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
          <InterestChips interests={PLACEHOLDER_GUIDE.interests} />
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
            title={`Reviews (${PLACEHOLDER_GUIDE.reviewCount})`}
            href={`/traveler/discover/${localGuide.id}/reviews`}
          />
          <div className="flex gap-2.5">
            <DesignImage name="traveler-avatar" size={48} className="self-start" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                {review.author} · {review.countryName}
                <span aria-label={`${review.stars} stars`} className="flex">
                  {Array.from({ length: review.stars }, (_, index) => (
                    <Star
                      key={index}
                      aria-hidden
                      className="size-3 fill-game-gold text-game-gold"
                    />
                  ))}
                </span>
              </p>
              <p className="text-sm text-secondary-text">
                {name} showed me the best local spots in town!
              </p>
            </div>
          </div>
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
