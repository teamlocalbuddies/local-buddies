import Link from 'next/link'

import { MeetupChat } from '@/components/meetups/meetup-chat'
import { MeetupInfo } from '@/components/meetups/meetup-info'
import { PersonCard } from '@/components/meetups/person-card'
import type { MeetupDetail, MeetupRole } from '@/lib/meetups'

type MeetupDetailViewProps = {
  meetup: MeetupDetail
  viewerId: string
  viewerRole: MeetupRole
  title: string
  backHref: string
  showTimeline?: boolean
  // Buttons for this screen (accept/decline, "We met!"), shown above the chat.
  children?: React.ReactNode
}

// Shared layout of the meetup detail screens: the other person, the meetup, actions and chat.
export function MeetupDetailView({
  meetup,
  viewerId,
  viewerRole,
  title,
  backHref,
  showTimeline,
  children
}: MeetupDetailViewProps) {
  const otherPerson = viewerRole === 'traveler' ? meetup.localGuide : meetup.traveler

  return (
    <div className="grid gap-4">
      <Link href={backHref} className="text-sm text-muted-foreground hover:underline">
        ← Back
      </Link>
      <h1 className="text-2xl font-bold">{title}</h1>
      <PersonCard
        label={viewerRole === 'traveler' ? 'Local guide' : 'Traveler'}
        person={otherPerson}
      />
      <MeetupInfo meetup={meetup} showTimeline={showTimeline} />
      {children}
      <MeetupChat meetup={meetup} viewerId={viewerId} />
    </div>
  )
}
