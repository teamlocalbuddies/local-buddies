import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'

import { ChatRoom } from '@/components/meetups/chat-room'
import { PersonSummary } from '@/components/meetups/person-summary'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { formatTravelerOrigin } from '@/lib/format'
import { getMeetupDetail } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Chat · Local Buddies' }

// L-11 Chat room (all states)
export default async function LocalMeetupChatPage({
  params
}: PageProps<'/local/meetups/[id]/chat'>) {
  const session = await requireLocalGuide()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'localGuide'
  })
  if (!meetup) notFound()
  if (meetup.status === 'PENDING') redirect(`/local/requests/${meetup.id}`)

  const travelerName = getDisplayName(meetup.traveler)

  return (
    <ChatRoom
      meetup={meetup}
      viewerId={session.user.id}
      otherName={travelerName}
      header={
        <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-card px-3 py-2.5">
          <Link href={`/local/meetups/${meetup.id}`} aria-label="Back" className="text-primary">
            <ChevronLeft className="size-6" />
          </Link>
          <PersonSummary
            size="sm"
            name={travelerName}
            photoUrl={meetup.traveler.profile?.photoUrl ?? null}
            character={getAvatarCode(meetup.traveler.id, meetup.traveler.profile?.avatarCode)}
            subtitle={formatTravelerOrigin(meetup.traveler)}
          />
        </header>
      }
    />
  )
}
