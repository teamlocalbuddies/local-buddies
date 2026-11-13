import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { RejectLocalGuideForm } from '@/components/admin/reject-local-guide-form'
import { UserHeader, UserIdDetails, UserProfileDetails } from '@/components/admin/user-summary'
import { Button } from '@/components/ui/button'
import { getUserForAdmin } from '@/lib/admin-users'
import { LOCAL_GUIDE_STATUS_LABELS } from '@/lib/constants/user-statuses'
import { formatDateTime } from '@/lib/format'
import { requireAdmin } from '@/lib/session'
import {
  approveLocalGuideAction,
  rejectLocalGuideAction,
  removeLocalGuideAction
} from '@/server/actions/admin'

export const metadata: Metadata = { title: 'ID review · Local Buddies' }

// A-02 ID review detail
// One local guide application: approve, reject with a reason, or turn Local mode off.
// Admins compare the ID details the user sent (/onboarding/verify-id) with their profile.
export default async function IdReviewDetailPage({ params }: PageProps<'/admin/id-reviews/[id]'>) {
  await requireAdmin()
  const { id } = await params

  const user = await getUserForAdmin(id)
  if (!user) notFound()

  return (
    <>
      <Link href="/admin/id-reviews" className="text-sm text-muted-foreground hover:underline">
        ← All ID reviews
      </Link>
      <UserHeader user={user} />
      <UserIdDetails idVerification={user.idVerification} />

      <section className="grid gap-3 rounded-xl border bg-card p-4">
        <h2 className="text-xl font-bold">
          ID Verification: {LOCAL_GUIDE_STATUS_LABELS[user.localGuideStatus]}
        </h2>
        {user.localGuideStatus === 'NONE' ? (
          <p className="text-sm text-muted-foreground">
            This user hasn&apos;t applied to be a local guide (Traveler only).
          </p>
        ) : null}
        {user.localGuideReviewedAt ? (
          <p className="text-sm text-muted-foreground">
            Last reviewed {formatDateTime(user.localGuideReviewedAt)}
          </p>
        ) : null}
        {user.localGuideRejectionReason ? (
          <p className="text-sm">Rejection reason: {user.localGuideRejectionReason}</p>
        ) : null}
        {user.localGuideStatus !== 'NONE' && !user.profile?.location ? (
          <p className="text-sm text-destructive">
            This user has no location, so travelers can&apos;t send them requests.
          </p>
        ) : null}

        {user.localGuideStatus === 'APPROVED' ? (
          <form action={removeLocalGuideAction.bind(null, user.id)}>
            <Button type="submit" variant="outline">
              Turn off Local mode (back to traveler only)
            </Button>
          </form>
        ) : (
          <form action={approveLocalGuideAction.bind(null, user.id)}>
            <Button type="submit">
              {user.localGuideStatus === 'NONE' ? 'Activate Local mode' : 'Approve'}
            </Button>
          </form>
        )}
        {user.localGuideStatus === 'PENDING' ? (
          <RejectLocalGuideForm action={rejectLocalGuideAction.bind(null, user.id)} />
        ) : null}
      </section>

      <UserProfileDetails profile={user.profile} />

      <Link
        href={`/admin/users/${user.id}`}
        className="text-sm font-semibold underline underline-offset-4"
      >
        Manage this user (status, role)
      </Link>
    </>
  )
}
