import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { getHomePath } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'
import { approveSelfAsLocalGuideAction } from '@/server/actions/onboarding'

export const metadata: Metadata = { title: 'Verify ID · Local Buddies' }

// C-05 Verify intro, C-05a ID form, C-05b–d Verification status
// Users who aren't approved local guides land here (requireLocalGuide()). It shows where their
// application stands: an admin approves or rejects it at /admin/id-reviews. ID verification itself
// isn't built (the team hasn't decided if we'll have it).
export default async function VerifyIdPage() {
  const session = await requireSession()
  const { localGuideStatus } = session.user
  // Already approved: nothing to do here.
  if (localGuideStatus === 'APPROVED') redirect(await getHomePath(session.user.id))

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { localGuideRejectionReason: true }
  })

  return (
    <FlowScreen title="Verify ID" backHref="/traveler/discover">
      <form action={approveSelfAsLocalGuideAction} className="flex flex-1 flex-col">
        <FlowBody heading="Become a local guide">
          {localGuideStatus === 'PENDING' ? (
            <p className="text-base">
              Thanks for applying! An admin will review your local guide profile soon.
            </p>
          ) : localGuideStatus === 'REJECTED' ? (
            <>
              <p className="text-base">Your local guide application was not approved.</p>
              {user?.localGuideRejectionReason ? (
                <p className="text-sm">Reason: {user.localGuideRejectionReason}</p>
              ) : null}
            </>
          ) : (
            <p className="text-base">
              To use Local mode, choose Traveler + Local and complete your local profile.
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Temporary: while we build the app, you can also skip the review and activate Local mode
            yourself.
          </p>
        </FlowBody>
        <FlowActions>
          <Button type="submit" variant="cta" size="xl">
            Activate Local mode
          </Button>
        </FlowActions>
      </form>
    </FlowScreen>
  )
}
