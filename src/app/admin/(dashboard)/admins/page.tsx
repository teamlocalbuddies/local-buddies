import type { Metadata } from 'next'
import Link from 'next/link'

import { MakeAdminForm } from '@/components/admin/make-admin-form'
import { Button } from '@/components/ui/button'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'
import { setUserRoleAction } from '@/server/actions/admin'

export const metadata: Metadata = { title: 'Admins · Local Buddies' }

// Who can use the admin area. Admins can't remove themselves, so there's always one left.
export default async function AdminAdminsPage() {
  const session = await requireAdmin()

  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN' },
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, email: true, profile: { select: { displayName: true } } }
  })

  return (
    <>
      <h1 className="text-2xl font-bold">Admins</h1>
      <section className="rounded-xl border bg-card p-4">
        <MakeAdminForm />
      </section>
      <ul className="grid gap-2">
        {admins.map((admin) => (
          <li
            key={admin.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card p-4"
          >
            <span className="grid">
              <Link href={`/admin/users/${admin.id}`} className="font-semibold hover:underline">
                {getDisplayName(admin)}
              </Link>
              <span className="text-sm text-muted-foreground">{admin.email}</span>
            </span>
            {admin.id === session.user.id ? (
              <span className="text-sm text-muted-foreground">You</span>
            ) : (
              <form action={setUserRoleAction.bind(null, admin.id, 'USER')}>
                <Button type="submit" variant="outline" size="sm">
                  Remove admin access
                </Button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
