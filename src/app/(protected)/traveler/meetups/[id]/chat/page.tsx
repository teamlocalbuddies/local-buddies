import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'

import { ChatRoom } from '@/components/meetups/chat-room'
import { PersonSummary } from '@/components/meetups/person-summary'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { getMeetupDetail } from '@/lib/meetups'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Chat · Local Buddies' }

// T-16 Chat room (all states)
export default async function TravelerMeetupChatPage({
  params
}: PageProps<'/traveler/meetups/[id]/chat'>) {
  const session = await requireSession()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'traveler'
  })
  if (!meetup) notFound()

  const guideName = getDisplayName(meetup.localGuide)

  return (
    <ChatRoom
      meetup={meetup}
      viewerId={session.user.id}
      otherName={guideName}
      header={
        <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-card px-3 py-2.5">
          <Link href={`/traveler/meetups/${meetup.id}`} aria-label="Back" className="text-primary">
            <ChevronLeft className="size-6" />
          </Link>
          <PersonSummary
            size="sm"
            name={guideName}
            photoUrl={meetup.localGuide.profile?.photoUrl ?? null}
            character={getAvatarCode(meetup.localGuide.id, meetup.localGuide.profile?.avatarCode)}
            subtitle={`Local · ${meetup.location.name}`}
          />
        </header>
      }
    />
  )
}
