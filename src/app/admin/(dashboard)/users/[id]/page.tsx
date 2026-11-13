import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { UserHeader, UserProfileDetails } from '@/components/admin/user-summary'
import { Button } from '@/components/ui/button'
import { getUserForAdmin } from '@/lib/admin-users'
import {
  LOCAL_GUIDE_STATUS_LABELS,
  ROLE_LABELS,
  USER_STATUS_LABELS
} from '@/lib/constants/user-statuses'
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

  return (
    <>
      <Link href="/admin/users" className="text-sm text-muted-foreground hover:underline">
        ← All users
      </Link>
      <UserHeader user={user} />

      <section className="grid gap-3 rounded-xl border bg-card p-4">
        <h2 className="text-xl font-bold">Status: {USER_STATUS_LABELS[user.status]}</h2>
        {isMe ? (
          <p className="text-sm text-muted-foreground">You can&apos;t change your own status.</p>
        ) : (
          <form action={setUserStatusAction.bind(null, user.id)} className="flex gap-2">
            <select
              name="status"
              defaultValue={user.status}
              aria-label="Status"
              className="h-9 rounded-md border bg-background px-2 text-sm"
            >
              {Object.entries(USER_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <Button type="submit">Save status</Button>
          </form>
        )}
        <p className="text-sm text-muted-foreground">
          Suspended users can&apos;t use the app: they only see an &quot;account suspended&quot;
          page.
        </p>
      </section>

      <section className="grid gap-3 rounded-xl border bg-card p-4">
        <h2 className="text-xl font-bold">Role: {ROLE_LABELS[user.role]}</h2>
        {isMe ? (
          <p className="text-sm text-muted-foreground">You can&apos;t change your own role.</p>
        ) : user.role === 'ADMIN' ? (
          <form action={setUserRoleAction.bind(null, user.id, 'USER')}>
            <Button type="submit" variant="outline">
              Remove admin access
            </Button>
          </form>
        ) : (
          <form action={setUserRoleAction.bind(null, user.id, 'ADMIN')}>
            <Button type="submit" variant="outline">
              Make admin
            </Button>
          </form>
        )}
      </section>

      <section className="grid gap-3 rounded-xl border bg-card p-4">
        <h2 className="text-xl font-bold">
          Local guide application: {LOCAL_GUIDE_STATUS_LABELS[user.localGuideStatus]}
        </h2>
        <Link
          href={`/admin/id-reviews/${user.id}`}
          className="text-sm font-semibold underline underline-offset-4"
        >
          Manage the local guide application
        </Link>
      </section>

      <UserProfileDetails profile={user.profile} />
    </>
  )
}
