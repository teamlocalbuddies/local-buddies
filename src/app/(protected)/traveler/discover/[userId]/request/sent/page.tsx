import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { BadgeCheck } from 'lucide-react'

import { DesignImage } from '@/components/onboarding/design-image'
import { ProfilePhoto } from '@/components/profile/profile-photo'
import { Button } from '@/components/ui/button'
import { getAvatarCode } from '@/lib/constants/avatars'
import { PLACEHOLDER_GUIDE } from '@/lib/constants/placeholder-guide'
import { getDisplayName } from '@/lib/display-name'
import { formatDateTime } from '@/lib/format'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Request sent · Local Buddies' }

function sentLabel(invitedAt: Date) {
  const justNow = Date.now() - invitedAt.getTime() < 60 * 1000
  return justNow ? 'Sent just now' : `Sent ${formatDateTime(invitedAt)}`
}

// T-14 Request sent
export default async function RequestSentPage({
  params
}: PageProps<'/traveler/discover/[userId]/request/sent'>) {
  const session = await requireSession()
  const { userId } = await params

  const meetup = await prisma.meetup.findFirst({
    where: { travelerId: session.user.id, localGuideId: userId, status: 'PENDING' },
    orderBy: { invitedAt: 'desc' },
    select: {
      id: true,
      invitedAt: true,
      location: { select: { name: true } },
      localGuide: {
        select: {
          id: true,
          name: true,
          profile: { select: { displayName: true, photoUrl: true, avatarCode: true } }
        }
      }
    }
  })
  if (!meetup) redirect(`/traveler/discover/${userId}`)

  const name = getDisplayName(meetup.localGuide)

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-3.5 px-4 pt-12 pb-4 text-center">
        <div className="flex size-44 items-center justify-center rounded-full bg-cta-subtle">
          <DesignImage name="mascot" size={130} />
        </div>
        <h1 className="text-3xl font-extrabold">Request sent!</h1>
        <p className="text-base text-secondary-text">
          Once {name} accepts, you can start messaging and plan your meetup together.
        </p>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">
          Pending
        </span>
        <div className="flex w-full items-center gap-3 rounded-2xl border bg-card p-4 text-left">
          <ProfilePhoto
            photoUrl={meetup.localGuide.profile?.photoUrl ?? null}
            character={getAvatarCode(meetup.localGuide.id, meetup.localGuide.profile?.avatarCode)}
            size={44}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="flex items-center gap-1.5 text-lg font-semibold">
              {name}
              {PLACEHOLDER_GUIDE.isVerified ? (
                <BadgeCheck
                  aria-label="Verified"
                  className="size-4 fill-trust-verified text-card"
                />
              ) : null}
            </p>
            <p className="text-xs font-medium text-secondary-text">
              {meetup.location.name} · {sentLabel(meetup.invitedAt)}
            </p>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t bg-card px-4 pt-3 pb-4">
        <div className="mx-auto flex max-w-2xl flex-col gap-2.5">
          <Button asChild variant="cta" size="xl">
            <Link href={`/traveler/meetups/${meetup.id}`}>View meetup</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="xl"
            className="border-[1.5px] border-primary bg-card text-primary hover:bg-primary-subtle hover:text-primary"
          >
            <Link href="/traveler/discover">Keep exploring</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
