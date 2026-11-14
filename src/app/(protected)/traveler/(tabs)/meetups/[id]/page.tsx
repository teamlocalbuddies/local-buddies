import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { MeetupDetailView } from '@/components/meetups/meetup-detail-view'
import { MeetupScheduleSection } from '@/components/meetups/meetup-schedule-section'
import { WeMetSection } from '@/components/meetups/we-met-section'
import { getMeetupDetail } from '@/lib/meetups'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Meetup · Local Buddies' }

// T-18 Meetup detail, T-19 Write review, T-24a–b Past meetup
// The traveler can cancel a pending request, and propose or accept a time once they're chatting.
export default async function TravelerMeetupDetailPage({
  params
}: PageProps<'/traveler/meetups/[id]'>) {
  const session = await requireSession()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'traveler'
  })
  if (!meetup) notFound()

  return (
    <MeetupDetailView
      meetup={meetup}
      viewerId={session.user.id}
      viewerRole="traveler"
      title="Meetup"
      backHref="/traveler/meetups"
      showTimeline
    >
      <WeMetSection meetup={meetup} viewerRole="traveler" />
      <MeetupScheduleSection meetup={meetup} viewerId={session.user.id} viewerRole="traveler" />
    </MeetupDetailView>
  )
}
