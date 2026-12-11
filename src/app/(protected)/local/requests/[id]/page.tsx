import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { BadgeCheck, CalendarDays, Languages, MessageCircle, Star } from 'lucide-react'

import { BadgePreview } from '@/components/badges/badge-preview'
import { InterestChips, LanguageChips } from '@/components/discover/profile-chips'
import { FlowActions, FlowScreen } from '@/components/layout/flow-screen'
import { InfoRow } from '@/components/meetups/info-row'
import { ProfilePhoto } from '@/components/profile/profile-photo'
import { DeclineRequestSheet } from '@/components/requests/decline-request-sheet'
import { Button } from '@/components/ui/button'
import { getBadgeProgress } from '@/lib/badges'
import { getLanguageName } from '@/lib/constants/languages'
import { getInterestLabels } from '@/lib/constants/profile-options'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatRating, formatTravelerOrigin } from '@/lib/format'
import { getMeetupDetail, isExpiredRequest } from '@/lib/meetups'
import { getReviewStats } from '@/lib/reviews'
import { requireLocalGuide } from '@/lib/session'
import { acceptMeetupAction, declineMeetupAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Request · Local Buddies' }

// L-07 Request detail, L-08 Decline sheet (?decline=1 opens it, from the Requests list)
export default async function RequestDetailPage({
  params,
  searchParams
}: PageProps<'/local/requests/[id]'>) {
  const session = await requireLocalGuide()
  const { id } = await params
  const { decline } = await searchParams

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'localGuide'
  })
  if (!meetup) notFound()
  // Once answered, it's not a request anymore: show it on the meetup page.
  if (meetup.status !== 'PENDING') redirect(`/local/meetups/${meetup.id}`)

  const traveler = meetup.traveler
  const travelerName = getDisplayName(traveler)
  const firstMessage = meetup.messages[0]?.body
  const expired = isExpiredRequest(meetup)
  // Every review the traveler received (as a traveler or as a guide).
  const [reviewStats, badges] = await Promise.all([
    getReviewStats(traveler.id),
    getBadgeProgress(traveler.id)
  ])

  return (
    <FlowScreen
      title={`Request from ${travelerName}`}
      titleClassName="text-lg font-semibold"
      backHref="/local/requests"
    >
      <div className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-3 px-4 pt-4 pb-6">
        <section className="flex flex-col items-center gap-1.5 rounded-2xl border bg-card p-5 text-center">
          <ProfilePhoto
            photoUrl={traveler.profile?.photoUrl ?? null}
            character={getAvatarCode(traveler.id, traveler.profile?.avatarCode)}
            size={80}
          />
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            {travelerName}
            <BadgeCheck aria-label="Verified" className="size-5 fill-trust-verified text-card" />
          </h1>
          <p className="text-sm text-secondary-text">{formatTravelerOrigin(traveler)}</p>
          <Link
            href={`/local/requests/${meetup.id}/reviews`}
            className="flex items-center gap-1 rounded text-xs font-medium text-secondary-text outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Star aria-hidden className="size-3.5 fill-game-gold text-game-gold" />
            {reviewStats.average === null
              ? 'No reviews yet'
              : `${formatRating(reviewStats.average)} (${reviewStats.count} ${reviewStats.count === 1 ? 'review' : 'reviews'})`}
          </Link>
        </section>

        <section className="flex flex-col gap-2.5 rounded-2xl border bg-card p-4">
          <h2 className="text-sm font-semibold text-muted-foreground">Languages</h2>
          <LanguageChips
            nativeLanguages={(traveler.profile?.nativeLanguageCodes ?? []).map(getLanguageName)}
            learningLanguages={(traveler.profile?.learningLanguageCodes ?? []).map(getLanguageName)}
          />
          {traveler.profile?.interestCodes.length ? (
            <>
              <h2 className="text-sm font-semibold text-muted-foreground">Interests</h2>
              <InterestChips interests={getInterestLabels(traveler.profile.interestCodes)} />
            </>
          ) : null}
        </section>

        <BadgePreview badges={badges} />

        <section className="grid gap-3 rounded-2xl border bg-card p-4 text-sm">
          <h2 className="font-semibold text-muted-foreground">Request</h2>
          <InfoRow icon={CalendarDays}>
            In town {formatDateRange(meetup.availableFrom, meetup.availableUntil)}
          </InfoRow>
          {/* Only older requests have a language: it's now agreed later, with the time. */}
          {meetup.practiceLanguageCode ? (
            <InfoRow icon={Languages}>
              Wants to practice {getLanguageName(meetup.practiceLanguageCode)}
            </InfoRow>
          ) : null}
          {firstMessage ? (
            <InfoRow icon={MessageCircle} muted>
              “{firstMessage}”
            </InfoRow>
          ) : null}
        </section>
      </div>

      <FlowActions>
        {expired ? (
          <p className="text-center text-xs font-medium text-muted-foreground">
            This request has expired: {travelerName}&apos;s last available day has passed.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <DeclineRequestSheet
              action={declineMeetupAction.bind(null, meetup.id)}
              travelerName={travelerName}
              defaultOpen={decline === '1'}
            />
            <form action={acceptMeetupAction.bind(null, meetup.id)} className="grid">
              <Button type="submit" variant="cta" size="xl">
                Accept
              </Button>
            </form>
          </div>
        )}
      </FlowActions>
    </FlowScreen>
  )
}
