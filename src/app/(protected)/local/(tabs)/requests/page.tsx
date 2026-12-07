import type { Metadata } from 'next'
import Link from 'next/link'

import { SwitchModeButton } from '@/components/layout/switch-mode-button'
import { Chip } from '@/components/meetups/meetup-status-chip'
import { MeetupCard } from '@/components/meetups/meetup-card'
import { Button } from '@/components/ui/button'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getDisplayName } from '@/lib/display-name'
import { formatDateRange, formatTravelerOrigin } from '@/lib/format'
import { getMeetupList, isExpiredRequest } from '@/lib/meetups'
import { requireLocalGuide } from '@/lib/session'
import { acceptMeetupAction } from '@/server/actions/meetups'

export const metadata: Metadata = { title: 'Requests · Local Buddies' }

// L-06 Requests: pending meetup requests this local guide received. Expired ones (the traveler's
// last available day has passed) are hidden because they can't be accepted.
export default async function RequestsPage() {
  const session = await requireLocalGuide()

  const requests = (
    await getMeetupList({ userId: session.user.id, role: 'localGuide', statuses: ['PENDING'] })
  ).filter((request) => !isExpiredRequest(request))

  return (
    <div className="grid gap-3">
      <header className="flex items-center gap-3">
        <h1 className="flex-1 text-2xl font-bold">Requests</h1>
        <SwitchModeButton to="traveler" />
      </header>

      {requests.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No requests yet.</p>
      ) : (
        <>
          <h2 className="text-sm font-semibold text-muted-foreground">New ({requests.length})</h2>
          <ul className="grid gap-3">
            {requests.map((request) => (
              <li key={request.id}>
                <MeetupCard
                  href={`/local/requests/${request.id}`}
                  name={getDisplayName(request.traveler)}
                  photoUrl={request.traveler.profile?.photoUrl ?? null}
                  character={getAvatarCode(
                    request.traveler.id,
                    request.traveler.profile?.avatarCode
                  )}
                  city={formatTravelerOrigin(request.traveler)}
                  when={formatDateRange(request.availableFrom, request.availableUntil)}
                  chip={<Chip tone="warning">New</Chip>}
                  footer={
                    <div className="grid flex-1 grid-cols-2 gap-2.5">
                      <Button
                        asChild
                        variant="outline"
                        className="border-2 border-primary text-primary"
                      >
                        <Link href={`/local/requests/${request.id}?decline=1`}>Decline</Link>
                      </Button>
                      <form action={acceptMeetupAction.bind(null, request.id)} className="grid">
                        <Button type="submit" variant="cta">
                          Accept
                        </Button>
                      </form>
                    </div>
                  }
                >
                  {request.messages[0] ? (
                    <span className="line-clamp-2 text-sm text-secondary-text">
                      “{request.messages[0].body}”
                    </span>
                  ) : null}
                </MeetupCard>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
