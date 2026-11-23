import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { MakeAdminForm } from '@/components/admin/make-admin-form'
import { AdminActionButton } from '@/components/admin/admin-action-button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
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
      <header className="grid gap-1">
        <h1 className="text-2xl font-bold">Admins</h1>
        <p className="text-sm font-normal text-secondary-text">
          Manage who can review applications and access the admin tools.
        </p>
      </header>
      <Card className="grid gap-4 rounded-2xl border p-6 ring-0">
        <div className="grid gap-1">
          <h2 className="text-lg font-semibold">Grant admin access</h2>
          <p className="text-sm font-normal text-secondary-text">
            Enter the email of an existing account to make them an admin.
          </p>
        </div>
        <MakeAdminForm />
      </Card>
      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <caption className="sr-only">{admins.length} administrators</caption>
          <TableHeader className="bg-background [&_th]:px-5 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="text-right">Access</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_td]:px-5 [&_td]:py-4">
            {admins.map((admin) => (
              <TableRow key={admin.id}>
                <TableCell>
                  <Link
                    href={`/admin/users/${admin.id}`}
                    className="flex w-fit items-center gap-2.5 rounded-sm text-base font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src="/images/admin/avatar-placeholder.svg"
                      alt=""
                      width={32}
                      height={32}
                    />
                    {getDisplayName(admin)}
                  </Link>
                </TableCell>
                <TableCell className="text-sm font-normal text-secondary-text">
                  {admin.email}
                </TableCell>
                <TableCell className="text-right">
                  {admin.id === session.user.id ? (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      You
                    </span>
                  ) : (
                    <AdminActionButton
                      action={setUserRoleAction.bind(null, admin.id, 'USER')}
                      label="Remove admin access"
                      title={`Remove admin access for ${getDisplayName(admin)}?`}
                      description={`${getDisplayName(admin)} will no longer be able to access the admin tools.`}
                      variant="destructive"
                      className="h-10 rounded-xl px-4 text-sm font-semibold"
                    />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
