import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { IdVerificationForm } from '@/components/onboarding/id-verification-form'
import { Button } from '@/components/ui/button'
import { COUNTRIES } from '@/lib/constants/countries'
import { getHomePath } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'
import { approveSelfAsLocalGuideAction } from '@/server/actions/onboarding'

export const metadata: Metadata = { title: 'Verify ID · Local Buddies' }

// C-05a ID form, C-05b–d Verification status
// Users who aren't approved local guides land here (requireLocalGuide()). What it shows depends on
// localGuideStatus:
//   NONE     → the ID form (submitIdVerificationAction makes the application PENDING)
//   PENDING  → review in progress
//   APPROVED → verified
//   REJECTED → the admin's reason
// Admins see the ID details and approve or reject them on /admin/id-reviews/[id].
export default async function VerifyIdPage() {
  const session = await requireSession()
  const { localGuideStatus } = session.user

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      localGuideRejectionReason: true,
      profile: { select: { dateOfBirth: true, nationalityCode: true } }
    }
  })
  // Users set up their profile first (it's also where local guides choose their location).
  if (!user?.profile) redirect(await getHomePath(session.user.id))

  if (localGuideStatus === 'NONE') {
    return (
      <FlowScreen title="Verify ID" backHref="/traveler/discover">
        <IdVerificationForm
          countries={COUNTRIES}
          defaults={{
            dateOfBirth: user.profile.dateOfBirth.toISOString().slice(0, 10),
            nationalityCode: user.profile.nationalityCode
          }}
        />
      </FlowScreen>
    )
  }

  // Approved guides go to Local mode; everyone else keeps using the app as a traveler.
  const homeHref = localGuideStatus === 'APPROVED' ? '/local/requests' : '/traveler/discover'

  return (
    <FlowScreen title="Verify ID" backHref="/traveler/discover">
      <FlowBody
        heading={
          localGuideStatus === 'APPROVED'
            ? 'You are verified!'
            : localGuideStatus === 'PENDING'
              ? 'Review in progress'
              : 'Your ID was not approved'
        }
      >
        {localGuideStatus === 'APPROVED' ? (
          <p className="text-base">You can now use Local mode and meet travelers.</p>
        ) : localGuideStatus === 'PENDING' ? (
          <p className="text-base">
            Thanks! Our team is checking your ID. You can keep using Local Buddies as a traveler
            meanwhile.
          </p>
        ) : (
          <p className="text-base">
            {user.localGuideRejectionReason ?? 'Contact us to know more.'}
          </p>
        )}
      </FlowBody>
      <FlowActions>
        <Button asChild variant="cta" size="xl">
          <Link href={homeHref}>Back to home</Link>
        </Button>
      </FlowActions>
      {localGuideStatus === 'PENDING' ? <SelfApproveShortcut /> : null}
    </FlowScreen>
  )
}

// TEMPORARY: lets the team skip the admin review while developing (see
// approveSelfAsLocalGuideAction). Only shown while the ID is waiting for review.
// Remove it together with that action.
function SelfApproveShortcut() {
  return (
    <form
      action={approveSelfAsLocalGuideAction}
      className="grid gap-2 border-t border-dashed px-4 py-4"
    >
      <p className="text-xs font-medium text-muted-foreground">
        Temporary, for development: skip the admin review and approve yourself.
      </p>
      <Button type="submit" variant="outline" className="justify-self-start">
        Self-approve
      </Button>
    </form>
  )
}
