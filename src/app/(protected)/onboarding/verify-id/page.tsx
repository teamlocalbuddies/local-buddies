import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { Button } from '@/components/ui/button'
import { getHomePath } from '@/lib/mode'
import { requireSession } from '@/lib/session'
import { approveSelfAsLocalGuideAction } from '@/server/actions/onboarding'

export const metadata: Metadata = { title: 'Verify ID · Local Buddies' }

// C-05 Verify intro, C-05a ID form, C-05b–d Verification status
// TEMPORARY: ID verification isn't built yet (the team hasn't decided if we'll have it), so this
// page only lets users approve themselves as a local guide. Replace it with the real screens later.
export default async function VerifyIdPage() {
  const session = await requireSession()
  // Already approved: nothing to do here.
  if (session.user.isLocalGuide) redirect(await getHomePath(session.user.id))

  return (
    <FlowScreen title="Verify ID" backHref="/traveler/discover">
      <form action={approveSelfAsLocalGuideAction} className="flex flex-1 flex-col">
        <FlowBody heading="Become a local guide">
          <p className="text-base">
            ID verification isn&apos;t available yet. For now, you can activate Local mode yourself.
          </p>
          <p className="text-sm text-muted-foreground">Temporary step while we build the app.</p>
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
