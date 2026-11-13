import { Button } from '@/components/ui/button'
import { getDisplayName } from '@/lib/display-name'
import { formatDateTime } from '@/lib/format'
import { canMarkAsMet, type MeetupDetail, type MeetupRole } from '@/lib/meetups'
import { markMeetupAsMetAction } from '@/server/actions/meetups'

type WeMetSectionProps = {
  meetup: MeetupDetail
  viewerRole: MeetupRole
}

// "We met!" button for scheduled meetups. Each person confirms on their own; the meetup is
// completed when both have confirmed.
export function WeMetSection({ meetup, viewerRole }: WeMetSectionProps) {
  if (meetup.status !== 'SCHEDULED') return null

  const myConfirmation =
    viewerRole === 'traveler' ? meetup.travelerCompletedAt : meetup.localGuideCompletedAt
  const otherPerson = viewerRole === 'traveler' ? meetup.localGuide : meetup.traveler

  if (myConfirmation) {
    return (
      <p className="text-sm text-muted-foreground">
        You confirmed you met on {formatDateTime(myConfirmation)}. Waiting for{' '}
        {getDisplayName(otherPerson)} to confirm too.
      </p>
    )
  }

  if (!canMarkAsMet(meetup)) {
    return (
      <p className="text-sm text-muted-foreground">
        You can press &quot;We met!&quot; after the meetup.
      </p>
    )
  }

  return (
    <form action={markMeetupAsMetAction.bind(null, meetup.id)}>
      <Button type="submit" variant="cta" className="w-full">
        We met!
      </Button>
    </form>
  )
}
