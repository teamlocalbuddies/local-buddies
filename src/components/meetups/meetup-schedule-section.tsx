import { ProposeTimeForm } from '@/components/meetups/propose-time-form'
import { Button } from '@/components/ui/button'
import { getDisplayName } from '@/lib/display-name'
import { formatMeetupTime } from '@/lib/format'
import {
  canCancel,
  canProposeTime,
  hasOpenProposal,
  type MeetupDetail,
  type MeetupRole
} from '@/lib/meetups'
import { todayIn } from '@/lib/time-zones'
import {
  acceptMeetupTimeAction,
  cancelMeetupAction,
  proposeMeetupTimeAction
} from '@/server/actions/meetups'

type MeetupScheduleSectionProps = {
  meetup: MeetupDetail
  viewerId: string
  viewerRole: MeetupRole
}

// Agreeing on a time (IN_TALKS → SCHEDULED) and canceling. Shared by the traveler and local
// meetup pages. See "Meetup lifecycle" in AGENTS.md.
export function MeetupScheduleSection({
  meetup,
  viewerId,
  viewerRole
}: MeetupScheduleSectionProps) {
  const otherPerson = viewerRole === 'traveler' ? meetup.localGuide : meetup.traveler
  const otherName = getDisplayName(otherPerson)

  return (
    <>
      {canProposeTime(meetup.status) ? (
        <>
          <ProposalStatus meetup={meetup} viewerId={viewerId} otherName={otherName} />
          <ProposeTimeForm
            action={proposeMeetupTimeAction.bind(null, meetup.id)}
            heading={
              meetup.status === 'SCHEDULED'
                ? 'Need to change the time?'
                : 'Agreed on place and time?'
            }
            cityName={meetup.location.name}
            today={todayIn(meetup.location.timeZone)}
            defaultMeetingPoint={meetup.meetingPoint ?? undefined}
          />
        </>
      ) : null}

      {canCancel(meetup.status, viewerRole) ? (
        <form action={cancelMeetupAction.bind(null, meetup.id)}>
          <Button type="submit" variant="outline" className="w-full text-destructive">
            {meetup.status === 'PENDING' ? 'Cancel request' : 'Cancel meetup'}
          </Button>
        </form>
      ) : null}
    </>
  )
}

// The open proposal (or the one that expired), and "Accept" for the person who didn't propose it.
function ProposalStatus({
  meetup,
  viewerId,
  otherName
}: {
  meetup: MeetupDetail
  viewerId: string
  otherName: string
}) {
  if (!meetup.proposedFor || !meetup.proposedMeetingPoint) return null

  const when = formatMeetupTime(meetup.proposedFor, meetup.location)
  const isMine = meetup.proposedById === viewerId

  if (!hasOpenProposal(meetup)) {
    return (
      <p className="text-sm text-muted-foreground">
        The proposed time ({when}) has passed. Propose a new one below.
      </p>
    )
  }

  return (
    <section className="grid gap-3 rounded-xl border border-primary bg-card p-4">
      <h2 className="text-lg font-semibold">
        {isMine ? 'You proposed a time' : `${otherName} proposed a time`}
      </h2>
      <p className="text-sm">
        <span className="font-semibold">{when}</span>
        <br />
        at {meetup.proposedMeetingPoint}
      </p>
      {isMine ? (
        <p className="text-sm text-muted-foreground">Waiting for {otherName} to accept it.</p>
      ) : (
        <form action={acceptMeetupTimeAction.bind(null, meetup.id)}>
          <Button type="submit" variant="cta" className="w-full">
            Accept this time
          </Button>
        </form>
      )}
    </section>
  )
}
