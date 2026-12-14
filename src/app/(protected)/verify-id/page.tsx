import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { FlowActions, FlowBody, FlowScreen } from '@/components/layout/flow-screen'
import { IdVerificationForm } from '@/components/onboarding/id-verification-form'
import { VerifyIdSteps } from '@/components/onboarding/verify-id-steps'
import { Button } from '@/components/ui/button'
import { COUNTRIES } from '@/lib/constants/countries'
import { ID_TYPE_CODES } from '@/lib/constants/id-types'
import { canSendIdForm } from '@/lib/id-verification'
import { getHomePath } from '@/lib/mode'
import { prisma } from '@/lib/prisma'
import { requireSession } from '@/lib/session'
import { toDateString } from '@/lib/time-zones'
import { approveSelfAsLocalGuideAction } from '@/server/actions/onboarding'

export const metadata: Metadata = { title: 'Verify ID · Local Buddies' }

// C-05a ID form, C-05b–d Verification status
// Users who aren't approved local guides land here (requireLocalGuide()). What it shows depends on
// localGuideStatus:
//   NONE     → the ID form (submitIdVerificationAction makes the application PENDING)
//   PENDING  → review in progress
//   APPROVED → verified
//   REJECTED → the admin's reason, and the ID form again (prefilled) to apply again
// Users without a city or a specialty are asked to add them first: local guides need them to be found.
// Admins see the ID details and approve or reject them on /admin/id-reviews/[id].
export default async function VerifyIdPage({ searchParams }: PageProps<'/verify-id'>) {
  const session = await requireSession()
  const { localGuideStatus } = session.user

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      localGuideRejectionReason: true,
      profile: {
        select: { dateOfBirth: true, nationalityCode: true, locationId: true, specialty: true }
      },
      idVerification: {
        select: {
          legalName: true,
          dateOfBirth: true,
          nationalityCode: true,
          idType: true,
          idNumber: true
        }
      }
    }
  })
  // Users set up their profile first (it's also where local guides choose their location).
  if (!user?.profile) redirect(await getHomePath(session.user.id))

  if (canSendIdForm(localGuideStatus)) {
    const isRejected = localGuideStatus === 'REJECTED'

    if (!user.profile.locationId) {
      return (
        <FlowScreen title="Verify ID" backHref="/traveler/discover">
          <div className="flex flex-1 flex-col">
            <FlowBody heading="Three steps to become a local guide">
              <p className="text-base">
                First add your city. After saving it, you&apos;ll come back here to verify your ID.
              </p>
              <VerifyIdSteps current={1} />
            </FlowBody>
            <FlowActions>
              {/* /profile/area sends users who aren't approved yet back here after saving. */}
              <Button asChild variant="cta" size="xl">
                <Link href="/profile/area">Add my city</Link>
              </Button>
            </FlowActions>
          </div>
        </FlowScreen>
      )
    }

    if (!user.profile.specialty) {
      return (
        <FlowScreen title="Verify ID" backHref="/traveler/discover">
          <div className="flex flex-1 flex-col">
            <FlowBody heading="Add your specialty first">
              <p className="text-base">
                Tell travelers what you can show them. Local Buddy uses it to suggest you, then
                you&apos;ll come back here to verify your ID.
              </p>
              <VerifyIdSteps current={2} />
            </FlowBody>
            <FlowActions>
              <Button asChild variant="cta" size="xl">
                <Link href="/profile/specialty">Add my specialty</Link>
              </Button>
            </FlowActions>
          </div>
        </FlowScreen>
      )
    }

    if (!isRejected && (await searchParams).step !== 'id') {
      return (
        <FlowScreen title="Verify ID" backHref="/traveler/discover">
          <div className="flex flex-1 flex-col">
            <FlowBody heading="Last step: verify your ID">
              <p className="text-base">
                Your city and specialty are saved. Send your ID details to finish.
              </p>
              <VerifyIdSteps current={3} />
            </FlowBody>
            <FlowActions>
              <Button asChild variant="cta" size="xl">
                <Link href="/verify-id?step=id">Verify my ID</Link>
              </Button>
            </FlowActions>
          </div>
        </FlowScreen>
      )
    }

    // Applying again: start from the details they sent last time.
    const previous = user.idVerification
    return (
      <FlowScreen title="Verify ID" backHref="/traveler/discover">
        <IdVerificationForm
          countries={COUNTRIES}
          heading={isRejected ? 'Your ID was not approved' : 'Verify your ID'}
          defaults={{
            legalName: (previous?.legalName ?? session.user.name).toUpperCase(),
            dateOfBirth: toDateString(previous?.dateOfBirth ?? user.profile.dateOfBirth),
            nationalityCode: previous?.nationalityCode ?? user.profile.nationalityCode,
            idType: ID_TYPE_CODES.find((code) => code === previous?.idType) ?? '',
            idNumber: previous?.idNumber ?? ''
          }}
        >
          {isRejected ? (
            <>
              <p className="text-base">
                {user.localGuideRejectionReason ?? 'Contact us to know more.'}
              </p>
              <p className="text-base font-semibold">Fix your details and send them again:</p>
            </>
          ) : null}
        </IdVerificationForm>
      </FlowScreen>
    )
  }

  // Approved guides go to Local mode; pending ones keep using the app as a traveler.
  const homeHref = localGuideStatus === 'APPROVED' ? '/local/requests' : '/traveler/discover'

  return (
    <FlowScreen title="Verify ID" backHref="/traveler/discover">
      <FlowBody
        heading={localGuideStatus === 'APPROVED' ? 'You are verified!' : 'Review in progress'}
      >
        {localGuideStatus === 'APPROVED' ? (
          <p className="text-base">You can now use Local mode and meet travelers.</p>
        ) : (
          <p className="text-base">
            Thanks! Our team is checking your ID. You can keep using Local Buddies as a traveler
            meanwhile.
          </p>
        )}
      </FlowBody>
      <FlowActions>
        <Button asChild variant="cta" size="xl">
          <Link href={homeHref}>Back to home</Link>
        </Button>
      </FlowActions>
      {/* Development only (`npm run dev`); the action checks it too. */}
      {localGuideStatus === 'PENDING' && process.env.NODE_ENV === 'development' ? (
        <SelfApproveShortcut />
      ) : null}
    </FlowScreen>
  )
}

// TEMPORARY: lets the team skip the admin review while developing (see
// approveSelfAsLocalGuideAction). Only shown while the ID is waiting for review, and only in
// development (`npm run dev`).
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
