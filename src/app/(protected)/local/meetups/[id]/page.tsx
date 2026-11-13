import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { MeetupDetailView } from '@/components/meetups/meetup-detail-view'
import { MeetupScheduleSection } from '@/components/meetups/meetup-schedule-section'
import { WeMetSection } from '@/components/meetups/we-met-section'
import { getMeetupDetail } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'

export const metadata: Metadata = { title: 'Meetup · Local Buddies' }

// L-13 Meetup detail, L-18a–b Past meetup
export default async function LocalMeetupDetailPage({ params }: PageProps<'/local/meetups/[id]'>) {
  const session = await requireLocalGuide()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'localGuide'
  })
  if (!meetup) notFound()
  // Not answered yet: it's still a request.
  if (meetup.status === 'PENDING') redirect(`/local/requests/${meetup.id}`)

  return (
    <MeetupDetailView
      meetup={meetup}
      viewerId={session.user.id}
      viewerRole="localGuide"
      title="Meetup"
      backHref="/local/meetups"
      showTimeline
    >
      <WeMetSection meetup={meetup} viewerRole="localGuide" />
      <MeetupScheduleSection meetup={meetup} viewerId={session.user.id} viewerRole="localGuide" />
    </MeetupDetailView>
  )
}
