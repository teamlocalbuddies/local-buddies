import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Check, MessageCircle } from 'lucide-react'

import { FlowActions } from '@/components/layout/flow-screen'
import { MeetupStatusChip } from '@/components/meetups/meetup-status-chip'
import { PersonSummary } from '@/components/meetups/person-summary'
import { Button } from '@/components/ui/button'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange } from '@/lib/format'
import { getMeetupDetail } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Request accepted · Local Buddies' }

// L-09 Request accepted: shown right after acceptMeetupAction.
export default async function RequestAcceptedPage({
  params
}: PageProps<'/local/requests/[id]/accepted'>) {
  const session = await requireLocalGuide()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'localGuide'
  })
  if (!meetup || meetup.status === 'PENDING') notFound()

  const travelerName = getDisplayName(meetup.traveler)

  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-3.5 px-4 pt-14 pb-6 text-center">
        <span className="flex size-30 items-center justify-center rounded-full bg-status-success text-primary-foreground">
          <Check aria-hidden className="size-15" strokeWidth={3} />
        </span>
        <h1 className="text-3xl font-extrabold">Request accepted!</h1>
        <p className="text-base text-secondary-text">
          We&apos;ve emailed {travelerName}. Say hi and plan the details together.
        </p>
        <section className="w-full rounded-2xl border bg-card p-4 text-left">
          <PersonSummary
            name={travelerName}
            photoUrl={meetup.traveler.profile?.photoUrl ?? null}
            character={getAvatarCode(meetup.traveler.id, meetup.traveler.profile?.avatarCode)}
            subtitle={formatDateRange(meetup.availableFrom, meetup.availableUntil)}
            aside={<MeetupStatusChip meetup={meetup} />}
          />
        </section>
      </div>
      <FlowActions>
        <Button asChild variant="cta" size="xl">
          <Link href={`/local/meetups/${meetup.id}/chat`}>
            <MessageCircle className="size-5" />
            Say hi to {travelerName}
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="xl"
          className="border-2 border-primary text-primary"
        >
          <Link href="/local/requests">Back to requests</Link>
        </Button>
      </FlowActions>
    </div>
  )
}
