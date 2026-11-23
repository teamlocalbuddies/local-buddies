import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { z } from 'zod'
import { ChevronRight } from 'lucide-react'

import { AdminAccountBadge, AdminStatusBadge } from '@/components/admin/admin-status-badge'
import { AdminSummaryCards } from '@/components/admin/admin-summary-cards'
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
import { formatDateTime } from '@/lib/format'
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

// A-03 Users: the admin home (admins land here after logging in, see getHomePath()).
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

  const [users, total] = await Promise.all([
    prisma.user.findMany({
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
    }),
    prisma.user.count({ where })
  ])

  return (
    <>
      <header className="grid gap-1">
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-sm font-normal text-secondary-text">
          Everyone who signed up. Search or filter to find someone.
        </p>
      </header>
      <AdminSummaryCards />
      {/* A plain GET form: submitting it just changes the URL's search params. */}
      <form
        key={JSON.stringify({ q, mode, localGuide, status })}
        className="flex flex-wrap items-center gap-3"
      >
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search name or email"
          aria-label="Search name or email"
          className="h-12 min-w-60 flex-1 rounded-xl bg-card px-4 md:text-base"
        />
        <select
          name="mode"
          defaultValue={mode ?? ''}
          aria-label="Mode"
          className="h-12 rounded-xl border border-input bg-card px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          className="h-12 rounded-xl border border-input bg-card px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
          className="h-12 rounded-xl border border-input bg-card px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">All statuses</option>
          {Object.entries(USER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button type="submit" className="h-12 rounded-xl px-4 text-base font-bold">
          Search
        </Button>
        <Link
          href="/admin/users"
          className="rounded-sm text-sm font-semibold text-primary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Clear
        </Link>
      </form>
      <p className="text-sm font-normal text-secondary-text">
        {total} {total === 1 ? 'user matches' : 'users match'} the filters
      </p>
      {users.length < total ? (
        <p className="text-sm text-secondary-text">
          Showing the latest {users.length} results. Refine the filters to see other users.
        </p>
      ) : null}
      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <caption className="sr-only">Users matching the current filters</caption>
          <TableHeader className="bg-background [&_th]:px-5 [&_th]:py-3 [&_th]:text-xs [&_th]:font-medium [&_th]:text-muted-foreground">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Mode</TableHead>
              <TableHead>Local guide</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Joined</TableHead>
              <TableHead>
                <span className="sr-only">Open user</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_td]:px-5 [&_td]:py-3.5">
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Link
                    href={`/admin/users/${user.id}`}
                    className="flex w-fit items-center gap-2.5 rounded-sm text-base font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src="/images/admin/avatar-placeholder.svg"
                      alt=""
                      width={32}
                      height={32}
                    />
                    {getDisplayName(user)}
                  </Link>
                </TableCell>
                <TableCell className="text-sm font-normal text-secondary-text">
                  {user.email}
                </TableCell>
                <TableCell>
                  <span
                    className={
                      user.localGuideStatus === 'NONE'
                        ? 'rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground'
                        : 'rounded-full border px-2 py-0.5 text-xs font-medium'
                    }
                  >
                    {USER_MODE_LABELS[getUserMode(user.localGuideStatus)]}
                  </span>
                </TableCell>
                <TableCell>
                  <AdminStatusBadge status={user.localGuideStatus} />
                </TableCell>
                <TableCell>
                  <AdminAccountBadge status={user.status} />
                </TableCell>
                <TableCell className="text-sm font-normal">{ROLE_LABELS[user.role]}</TableCell>
                <TableCell className="text-right text-sm font-normal text-secondary-text">
                  <time dateTime={user.createdAt.toISOString()}>
                    {formatDateTime(user.createdAt)}
                  </time>
                </TableCell>
                <TableCell>
                  <Button asChild variant="ghost" size="icon">
                    <Link
                      href={`/admin/users/${user.id}`}
                      aria-label={`Open ${getDisplayName(user)}'s account`}
                    >
                      <ChevronRight aria-hidden className="size-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="h-48 text-center">
                  <p className="text-base font-semibold">No users found</p>
                  <p className="mt-1 text-sm font-normal text-secondary-text">
                    Try another name, email or filter.
                  </p>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
