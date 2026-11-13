import type { Metadata } from 'next'
import Link from 'next/link'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import type { Prisma } from '@/generated/prisma/client'
import {
  getUserMode,
  LOCAL_GUIDE_STATUS_LABELS,
  ROLE_LABELS,
  USER_MODE_LABELS,
  USER_STATUS_LABELS
} from '@/lib/constants/user-statuses'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'

export const metadata: Metadata = { title: 'Users · Local Buddies' }

// The filters come from the URL (?q=…&mode=…&localGuide=…&status=…), so a filtered list can be
// shared or bookmarked. Unknown values are ignored.
const filtersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  // traveler = traveler only (localGuideStatus NONE), local = chose Traveler + Local
  mode: z.enum(['traveler', 'local']).optional().catch(undefined),
  // Review status of the local guide application.
  localGuide: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional().catch(undefined),
  status: z.enum(['ACTIVE', 'SUSPENDED']).optional().catch(undefined)
})

// The local guide application statuses (NONE = "Traveler only" is the mode filter instead).
const APPLICATION_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const

// A-03 Users
export default async function AdminUsersPage({ searchParams }: PageProps<'/admin/users'>) {
  await requireAdmin()
  const { q, mode, localGuide, status } = filtersSchema.parse(await searchParams)

  const where: Prisma.UserWhereInput = {
    status,
    // Both filters narrow localGuideStatus, so combine them with AND.
    AND: [
      mode === 'traveler' ? { localGuideStatus: 'NONE' } : {},
      mode === 'local' ? { localGuideStatus: { not: 'NONE' } } : {},
      localGuide ? { localGuideStatus: localGuide } : {}
    ],
    // Search by account name, email or the profile's display name (case-insensitive).
    OR: q
      ? [
          { name: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
          { profile: { displayName: { contains: q, mode: 'insensitive' } } }
        ]
      : undefined
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      localGuideStatus: true,
      createdAt: true,
      profile: { select: { displayName: true } }
    }
  })

  return (
    <>
      <h1 className="text-2xl font-bold">Users</h1>
      {/* A plain GET form: submitting it just changes the URL's search params. */}
      <form className="flex flex-wrap items-end gap-2">
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search name or email"
          aria-label="Search name or email"
          className="max-w-xs"
        />
        <select
          name="mode"
          defaultValue={mode ?? ''}
          aria-label="Mode"
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">All modes</option>
          {Object.entries(USER_MODE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          name="localGuide"
          defaultValue={localGuide ?? ''}
          aria-label="Local guide application"
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">Any local guide status</option>
          {APPLICATION_STATUSES.map((value) => (
            <option key={value} value={value}>
              {LOCAL_GUIDE_STATUS_LABELS[value]}
            </option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={status ?? ''}
          aria-label="Status"
          className="h-9 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">All statuses</option>
          {Object.entries(USER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button type="submit">Search</Button>
        <Link href="/admin/users" className="text-sm underline underline-offset-4">
          Clear
        </Link>
      </form>
      <p className="text-sm text-muted-foreground">{users.length} users</p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Mode</TableHead>
            <TableHead>Local guide</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="text-right">Joined</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                <Link href={`/admin/users/${user.id}`} className="underline underline-offset-4">
                  {getDisplayName(user)}
                </Link>
              </TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{USER_MODE_LABELS[getUserMode(user.localGuideStatus)]}</TableCell>
              <TableCell>
                {user.localGuideStatus === 'NONE'
                  ? '—'
                  : LOCAL_GUIDE_STATUS_LABELS[user.localGuideStatus]}
              </TableCell>
              <TableCell>{USER_STATUS_LABELS[user.status]}</TableCell>
              <TableCell>{ROLE_LABELS[user.role]}</TableCell>
              <TableCell className="text-right">
                {user.createdAt.toLocaleDateString('en-US')}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  )
}
