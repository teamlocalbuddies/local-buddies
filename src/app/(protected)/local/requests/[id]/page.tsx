import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { MeetupDetailView } from '@/components/meetups/meetup-detail-view'
import { Button } from '@/components/ui/button'
import { getMeetupDetail, isExpiredRequest } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'
import { acceptMeetupAction, declineMeetupAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Request · Local Buddies' }

// L-07 Request detail, L-08 Decline sheet, L-09 Request accepted
export default async function RequestDetailPage({ params }: PageProps<'/local/requests/[id]'>) {
  const session = await requireLocalGuide()
  const { id } = await params

  const meetup = await getMeetupDetail({
    meetupId: id,
    userId: session.user.id,
    role: 'localGuide'
  })
  if (!meetup) notFound()
  // Once answered, it's not a request anymore: show it on the meetup page.
  if (meetup.status !== 'PENDING') redirect(`/local/meetups/${meetup.id}`)

  return (
    <MeetupDetailView
      meetup={meetup}
      viewerId={session.user.id}
      viewerRole="localGuide"
      title="Meetup request"
      backHref="/local/requests"
    >
      {isExpiredRequest(meetup) ? (
        <p className="text-sm text-muted-foreground">
          This request has expired: the traveler&apos;s last available day has passed.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <form action={declineMeetupAction.bind(null, meetup.id)}>
            <Button type="submit" variant="outline" className="w-full">
              Decline
            </Button>
          </form>
          <form action={acceptMeetupAction.bind(null, meetup.id)}>
            <Button type="submit" variant="cta" className="w-full">
              Accept
            </Button>
          </form>
        </div>
      )}
    </MeetupDetailView>
  )
}
