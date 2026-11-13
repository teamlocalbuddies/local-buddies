import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RequestMeetupForm } from '@/components/discover/request-meetup-form'
import { PersonCard } from '@/components/meetups/person-card'
import { getLanguageName } from '@/lib/constants/languages'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'
import { todayIn } from '@/lib/time-zones'
import { requestMeetupAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Local profile · Local Buddies' }

// T-13 Local profile, T-14 Request sent
export default async function LocalProfilePage({
  params
}: PageProps<'/traveler/discover/[userId]'>) {
  const session = await requireSession()
  const { userId } = await params

  const [localGuide, myProfile, completedMeetupCount] = await Promise.all([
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

  // Practice one of the guide's native languages; preselect one the traveler is learning.
  const languageCodes = localGuide.profile?.nativeLanguageCodes ?? []
  const defaultLanguageCode =
    languageCodes.find((code) => myProfile?.learningLanguageCodes.includes(code)) ??
    languageCodes[0]

  return (
    <div className="grid gap-4">
      <Link href="/traveler/discover" className="text-sm text-muted-foreground hover:underline">
        ← Back
      </Link>
      <h1 className="text-2xl font-bold">Local profile</h1>
      <PersonCard
        label={`Local guide · ${localGuide.profile?.location?.name ?? 'No location'}`}
        person={localGuide}
      />
      <p className="text-sm">
        <span className="font-semibold">{completedMeetupCount}</span>{' '}
        {completedMeetupCount === 1 ? 'completed meetup' : 'completed meetups'}
      </p>
      {localGuide.profile?.location && languageCodes.length > 0 ? (
        <RequestMeetupForm
          action={requestMeetupAction.bind(null, localGuide.id)}
          languages={languageCodes.map((code) => ({ code, name: getLanguageName(code) }))}
          defaultLanguageCode={defaultLanguageCode}
          today={todayIn(localGuide.profile.location.timeZone)}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          This local guide hasn&apos;t finished their profile, so they can&apos;t receive requests
          yet.
        </p>
      )}
    </div>
  )
}
