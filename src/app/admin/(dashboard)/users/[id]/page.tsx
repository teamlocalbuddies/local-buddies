import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { AdminStatusBadge } from '@/components/admin/admin-status-badge'
import { AdminActionButton } from '@/components/admin/admin-action-button'
import { UserStatusForm } from '@/components/admin/user-status-form'
import { ProfilePhoto } from '@/components/profile/profile-photo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getUserForAdmin } from '@/lib/admin-users'
import { getAvatarCode } from '@/lib/constants/avatars'
import { getCountryName } from '@/lib/constants/countries'
import { getIdTypeLabel } from '@/lib/constants/id-types'
import { getLanguageName } from '@/lib/constants/languages'
import { getUserMode, ROLE_LABELS, USER_MODE_LABELS } from '@/lib/constants/user-statuses'
import { formatDate, formatDateTime } from '@/lib/format'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'
import { setUserRoleAction, setUserStatusAction } from '@/server/actions/admin'

export const metadata: Metadata = { title: 'User · Local Buddies' }

// A-04 User detail
// Manage one user: status and role. The profile is read-only (only the user edits it), and the
// local guide application is managed on /admin/id-reviews/[id].
export default async function AdminUserPage({ params }: PageProps<'/admin/users/[id]'>) {
  const session = await requireAdmin()
  const { id } = await params

  const user = await getUserForAdmin(id)
  if (!user) notFound()

  // Admins can't change their own status or role (so they can't lock themselves out).
  const isMe = user.id === session.user.id
  const name = user.name
  const completedMeetups = await prisma.meetup.count({
    where: { status: 'COMPLETED', OR: [{ travelerId: id }, { localGuideId: id }] }
  })

  return (
    <>
      <header className="flex items-center gap-3">
        <Button asChild variant="outline" size="icon" className="bg-card">
          <Link href="/admin/users" aria-label="Back to users">
            <Image src="/images/admin/back.svg" alt="" width={18} height={18} />
          </Link>
        </Button>
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-bold wrap-break-word">{name}</h1>
          <p className="text-sm font-normal wrap-break-word text-secondary-text">
            {user.email} · joined {formatDateTime(user.createdAt)}
          </p>
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="grid min-w-0 gap-6">
          <Card aria-label="User profile" className="grid gap-4 rounded-2xl border p-6 ring-0">
            <div className="flex items-center gap-4">
              {user.profile ? (
                <ProfilePhoto
                  photoUrl={user.profile.photoUrl}
                  character={getAvatarCode(user.id, user.profile.avatarCode)}
                  size={64}
                />
              ) : (
                <Image src="/images/admin/profile-placeholder.svg" alt="" width={64} height={64} />
              )}
              <div className="min-w-0 space-y-1.5">
                <h2 className="text-xl font-bold wrap-break-word">{name}</h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border px-2 py-0.5 text-xs font-medium">
                    {USER_MODE_LABELS[getUserMode(user.localGuideStatus)]}
                  </span>
                  <AdminStatusBadge status={user.localGuideStatus} />
                </div>
              </div>
            </div>
            <dl className="flex flex-wrap gap-x-8 gap-y-4">
              {[
                {
                  label: 'Nationality',
                  value: user.profile ? getCountryName(user.profile.nationalityCode) : '—'
                },
                { label: 'Region', value: user.profile?.location?.name ?? '—' },
                { label: 'Completed meetups', value: completedMeetups },
                { label: 'Email', value: user.emailVerified ? 'Verified' : 'Not verified' }
              ].map((fact) => (
                <div key={fact.label} className="grid gap-0.5">
                  <dt className="text-xs font-medium text-muted-foreground">{fact.label}</dt>
                  <dd className="text-base font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="grid gap-3 rounded-2xl border p-6 ring-0">
            <h2 className="text-lg font-semibold">ID verification</h2>
            {/* The backend stores the latest application, not a full verification history. */}
            {user.idVerification ? (
              <div className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div className="grid gap-1">
                  <p className="text-sm font-normal">
                    Submitted · {getIdTypeLabel(user.idVerification.idType)}
                  </p>
                  <time
                    dateTime={user.idVerification.submittedAt.toISOString()}
                    className="text-xs font-medium text-muted-foreground"
                  >
                    {formatDateTime(user.idVerification.submittedAt)}
                  </time>
                </div>
                <AdminStatusBadge status={user.localGuideStatus} />
              </div>
            ) : (
              <p className="text-sm font-normal text-secondary-text">
                This user hasn&apos;t submitted ID details.
              </p>
            )}
            {user.localGuideReviewedAt ? (
              <p className="text-sm font-normal text-secondary-text">
                Last reviewed {formatDateTime(user.localGuideReviewedAt)}
              </p>
            ) : null}
            {user.localGuideRejectionReason ? (
              <p className="text-sm font-normal wrap-break-word">
                Reason: {user.localGuideRejectionReason}
              </p>
            ) : null}
            <Link
              href={`/admin/id-reviews/${user.id}`}
              className="w-fit text-sm font-semibold text-primary underline underline-offset-4"
            >
              Manage the local guide application
            </Link>
          </Card>

          <Card className="grid gap-3 rounded-2xl border p-6 ring-0">
            <h2 className="text-lg font-semibold">Profile details</h2>
            {user.profile ? (
              <dl className="grid gap-4">
                {[
                  { label: 'Date of birth', value: formatDate(user.profile.dateOfBirth) },
                  {
                    label: 'Native languages',
                    value: user.profile.nativeLanguageCodes.map(getLanguageName).join(', ') || '—'
                  },
                  {
                    label: 'Learning',
                    value: user.profile.learningLanguageCodes.map(getLanguageName).join(', ') || '—'
                  },
                  { label: 'Bio', value: user.profile.bio || '—' }
                ].map((field) => (
                  <div key={field.label} className="grid gap-1">
                    <dt className="text-xs font-medium text-muted-foreground">{field.label}</dt>
                    <dd className="text-sm font-normal wrap-break-word whitespace-pre-wrap">
                      {field.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm font-normal text-secondary-text">
                This user hasn&apos;t set up a profile yet.
              </p>
            )}
          </Card>
        </div>

        <div className="grid min-w-0 gap-6">
          <Card className="rounded-2xl border p-6 ring-0">
            <UserStatusForm
              key={user.id}
              name={name}
              action={setUserStatusAction.bind(null, user.id)}
              status={user.status}
              isCurrentUser={isMe}
            />
          </Card>
          <Card className="grid gap-3 rounded-2xl border p-6 ring-0">
            <h2 className="text-lg font-semibold">Admin access</h2>
            <p className="text-sm font-normal text-secondary-text">
              Current role: {ROLE_LABELS[user.role]}
            </p>
            {isMe ? (
              <p className="text-sm font-normal text-secondary-text">
                You can&apos;t change your own role.
              </p>
            ) : (
              <AdminActionButton
                action={setUserRoleAction.bind(
                  null,
                  user.id,
                  user.role === 'ADMIN' ? 'USER' : 'ADMIN'
                )}
                label={user.role === 'ADMIN' ? 'Remove admin access' : 'Make admin'}
                title={
                  user.role === 'ADMIN'
                    ? `Remove admin access for ${name}?`
                    : `Make ${name} an admin?`
                }
                description={
                  user.role === 'ADMIN'
                    ? `${name} will no longer be able to access the admin tools.`
                    : `${name} will be able to review applications and manage users and administrators.`
                }
                variant={user.role === 'ADMIN' ? 'destructive' : 'cta'}
                className="h-11 w-full rounded-xl text-base font-bold"
              />
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
