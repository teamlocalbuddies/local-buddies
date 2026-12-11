import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Check } from 'lucide-react'

import { AdminActionButton } from '@/components/admin/admin-action-button'
import { AdminStatusBadge } from '@/components/admin/admin-status-badge'
import { RejectLocalGuideForm } from '@/components/admin/reject-local-guide-form'
import { UserProfileDetails } from '@/components/admin/user-summary'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getUserForAdmin } from '@/lib/admin-users'
import { getCountryName } from '@/lib/constants/countries'
import { getIdTypeLabel } from '@/lib/constants/id-types'
import { getUserMode, USER_MODE_LABELS } from '@/lib/constants/user-statuses'
import { formatDate, formatDateTime } from '@/lib/format'
import { requireAdmin } from '@/lib/session'
import { cn } from '@/lib/utils'
import {
  approveLocalGuideAction,
  rejectLocalGuideAction,
  removeLocalGuideAction
} from '@/server/actions/admin'

export const metadata: Metadata = { title: 'ID review · Local Buddies' }

function getAge(dateOfBirth: Date) {
  const today = new Date()
  let age = today.getUTCFullYear() - dateOfBirth.getUTCFullYear()
  if (
    today.getUTCMonth() < dateOfBirth.getUTCMonth() ||
    (today.getUTCMonth() === dateOfBirth.getUTCMonth() &&
      today.getUTCDate() < dateOfBirth.getUTCDate())
  )
    age--
  return age
}

// A-02 ID review detail: the ID details the user sent, the decision and their profile.
export default async function IdReviewDetailPage({ params }: PageProps<'/admin/id-reviews/[id]'>) {
  await requireAdmin()
  const { id } = await params
  const user = await getUserForAdmin(id)
  if (!user) notFound()

  const name = user.name
  const verification = user.idVerification
  const age = verification ? getAge(verification.dateOfBirth) : null
  const status = user.localGuideStatus

  return (
    <>
      <header className="flex items-center gap-3">
        <Button asChild variant="outline" size="icon" className="bg-card">
          <Link href="/admin/id-reviews" aria-label="Back to ID reviews">
            <Image src="/images/admin/back.svg" alt="" width={18} height={18} />
          </Link>
        </Button>
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-bold wrap-break-word">Review {name}&apos;s ID</h1>
          <p className="text-sm font-normal text-secondary-text">
            {verification
              ? `Submitted ${formatDateTime(verification.submittedAt)}`
              : 'No ID details submitted'}{' '}
            · {USER_MODE_LABELS[getUserMode(status)]}
          </p>
        </div>
      </header>

      <Card className="grid content-start gap-4 rounded-2xl border p-6 ring-0">
        <h2 className="text-lg font-semibold">Submitted info</h2>
        {verification ? (
          <>
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                { label: 'Legal name', value: verification.legalName },
                {
                  label: 'Date of birth',
                  value: `${formatDate(verification.dateOfBirth)} · age ${age}`
                },
                { label: 'Nationality', value: getCountryName(verification.nationalityCode) },
                { label: 'ID type', value: getIdTypeLabel(verification.idType) },
                { label: 'ID number', value: verification.idNumber },
                { label: 'Email', value: user.email }
              ].map((field) => (
                <div key={field.label} className="grid gap-0.5">
                  <dt className="text-xs font-medium text-muted-foreground">{field.label}</dt>
                  <dd className="text-base font-normal wrap-break-word">{field.value}</dd>
                </div>
              ))}
            </dl>
            {age !== null && age >= 18 ? (
              <p className="flex w-fit items-center gap-2 rounded-lg bg-status-success/10 px-3 py-2 text-sm font-semibold text-status-success">
                <Check aria-hidden className="size-4" />
                Age 18+
              </p>
            ) : (
              <p className="w-fit rounded-lg bg-destructive/10 px-3 py-2 text-sm font-semibold text-destructive">
                Under 18 — check eligibility before approving.
              </p>
            )}
            <p className="text-xs font-medium text-muted-foreground">
              ID details are visible to admins only.
            </p>
          </>
        ) : (
          <p className="text-sm font-normal text-secondary-text">
            This user hasn&apos;t submitted ID details.
          </p>
        )}
      </Card>

      {/*
        ID document photo: hidden for now. Users can't upload an ID image yet (only the details
        above), so there's nothing to show. Bring this card back (next to "Submitted info") once
        uploads exist.

        <Card className="grid content-start gap-4 rounded-2xl border p-6 ring-0">
          <h2 className="text-lg font-semibold">ID document</h2>
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border bg-background p-6 text-center">
            <FileImage aria-hidden className="size-12 text-muted-foreground" />
            <p className="text-base font-semibold">No document image available</p>
          </div>
        </Card>
      */}

      <Card className="grid gap-4 rounded-2xl border p-6 ring-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Decision</h2>
          <div role="status" aria-label="Application status">
            <AdminStatusBadge status={status} />
          </div>
        </div>
        {user.localGuideReviewedAt ? (
          <p className="text-sm font-normal text-secondary-text">
            Last reviewed {formatDateTime(user.localGuideReviewedAt)}
          </p>
        ) : null}
        {status !== 'NONE' && !user.profile?.location ? (
          <p role="alert" className="text-sm text-destructive">
            This user has no location, so travelers can&apos;t send them requests.
          </p>
        ) : null}

        {/* Always two halves: approving (left) and rejecting or turning off (right). */}
        <div className="grid gap-4 sm:grid-cols-2">
          <DecisionPanel tone="approve" title={status === 'APPROVED' ? 'Approved' : 'Approve'}>
            {status === 'APPROVED' ? (
              <p className="text-sm font-normal text-secondary-text">
                {name} can use Local mode and receive meetup requests.
              </p>
            ) : (
              <>
                <p className="text-sm font-normal text-secondary-text">
                  {status === 'NONE'
                    ? `${name} hasn't sent their ID. You can still turn on Local mode for them.`
                    : `${name} gets an email and can use Local mode to receive meetup requests.`}
                </p>
                <AdminActionButton
                  action={approveLocalGuideAction.bind(null, user.id)}
                  label={status === 'NONE' ? 'Activate Local mode' : 'Approve'}
                  title={`Approve ${name}'s ID?`}
                  description={`${name} will get an email and can use Local mode to receive meetup requests.`}
                  className="mt-auto h-11 w-full rounded-xl text-base font-bold"
                />
              </>
            )}
          </DecisionPanel>

          <DecisionPanel
            tone="reject"
            title={
              status === 'APPROVED'
                ? 'Turn off Local mode'
                : status === 'REJECTED'
                  ? 'Rejected'
                  : 'Reject'
            }
          >
            {status === 'PENDING' ? (
              <RejectLocalGuideForm
                name={name}
                action={rejectLocalGuideAction.bind(null, user.id)}
              />
            ) : status === 'REJECTED' ? (
              <>
                <p className="text-sm font-normal wrap-break-word">
                  Reason: {user.localGuideRejectionReason ?? '—'}
                </p>
                <p className="text-sm font-normal text-secondary-text">
                  {name} saw this reason by email and on their verification page, and can send their
                  ID again.
                </p>
              </>
            ) : status === 'APPROVED' ? (
              <>
                <p className="text-sm font-normal text-secondary-text">
                  {name} goes back to traveler only. Existing meetups are kept.
                </p>
                <AdminActionButton
                  action={removeLocalGuideAction.bind(null, user.id)}
                  label="Turn off Local mode"
                  title={`Turn off Local mode for ${name}?`}
                  description={`${name} will be a traveler only. Existing meetups will be kept.`}
                  variant="destructive"
                  className="mt-auto h-11 w-full rounded-xl text-base font-bold"
                />
              </>
            ) : (
              <p className="text-sm font-normal text-secondary-text">
                Nothing to reject: {name} hasn&apos;t applied.
              </p>
            )}
          </DecisionPanel>
        </div>
      </Card>

      <UserProfileDetails userId={user.id} profile={user.profile} />
      <Link
        href={`/admin/users/${user.id}`}
        className="w-fit text-sm font-semibold text-primary underline underline-offset-4"
      >
        Manage this user&apos;s account
      </Link>
    </>
  )
}

// One half of the Decision section: green border for approving, red for rejecting.
function DecisionPanel({
  tone,
  title,
  children
}: {
  tone: 'approve' | 'reject'
  title: string
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        'flex flex-col gap-3 rounded-xl border-2 p-4',
        tone === 'approve' ? 'border-status-success/40' : 'border-destructive/40'
      )}
    >
      <h3
        className={cn(
          'text-base font-semibold',
          tone === 'approve' ? 'text-status-success' : 'text-destructive'
        )}
      >
        {title}
      </h3>
      {children}
    </section>
  )
}
