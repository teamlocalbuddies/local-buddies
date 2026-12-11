import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { z } from 'zod'

import { AdminStatusBadge } from '@/components/admin/admin-status-badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { getCountryName } from '@/lib/constants/countries'
import { getIdTypeLabel } from '@/lib/constants/id-types'
import { getUserMode, USER_MODE_LABELS } from '@/lib/constants/user-statuses'
import { formatDateTime } from '@/lib/format'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'ID reviews · Local Buddies' }

const reviewStatusSchema = z.enum(['PENDING', 'APPROVED', 'REJECTED']).catch('PENDING')
const REVIEW_TABS = [
  { status: 'PENDING', label: 'Pending', emptyText: 'No IDs waiting for review.' },
  { status: 'APPROVED', label: 'Approved', emptyText: 'No approved applications yet.' },
  { status: 'REJECTED', label: 'Rejected', emptyText: 'No rejected applications.' }
] as const

export default async function IdReviewsPage({ searchParams }: PageProps<'/admin/id-reviews'>) {
  await requireAdmin()
  const status = reviewStatusSchema.parse((await searchParams).status)
  const [users, totals] = await Promise.all([
    prisma.user.findMany({
      where: { localGuideStatus: status },
      // Preserve the backend's oldest-first review order.
      orderBy: { updatedAt: 'asc' },
      select: {
        id: true,
        name: true,
        localGuideStatus: true,
        idVerification: {
          select: { nationalityCode: true, idType: true, submittedAt: true }
        }
      }
    }),
    prisma.user.groupBy({ by: ['localGuideStatus'], _count: { _all: true } })
  ])
  const selectedTab = REVIEW_TABS.find((tab) => tab.status === status) ?? REVIEW_TABS[0]

  return (
    <>
      <header className="grid gap-1">
        <h1 className="text-2xl font-bold">ID reviews</h1>
        <p className="text-sm font-normal text-secondary-text">
          Check each application and approve or reject it.
        </p>
      </header>

      <nav aria-label="ID review status" className="flex w-fit gap-1 rounded-xl bg-muted p-1">
        {REVIEW_TABS.map((tab) => {
          const count =
            totals.find((group) => group.localGuideStatus === tab.status)?._count._all ?? 0
          return (
            <Link
              key={tab.status}
              href={`/admin/id-reviews?status=${tab.status}`}
              aria-current={status === tab.status ? 'page' : undefined}
              className={cn(
                'rounded-lg px-3 py-1.5 text-sm font-semibold text-secondary-text outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
                status === tab.status && 'bg-card text-foreground shadow-sm'
              )}
            >
              {tab.label} {count}
            </Link>
          )
        })}
      </nav>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <caption className="sr-only">{selectedTab.label} local guide applications</caption>
          <TableHeader className="bg-background">
            <TableRow className="hover:bg-transparent">
              {['Display name', 'Mode', 'Nationality', 'ID type', 'Submitted', 'Status'].map(
                (label) => (
                  <TableHead
                    key={label}
                    className="px-5 py-3 text-xs font-medium text-muted-foreground"
                  >
                    {label}
                  </TableHead>
                )
              )}
              <TableHead className="px-5">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length ? (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="px-5 py-3.5">
                    <Link
                      href={`/admin/id-reviews/${user.id}`}
                      className="flex w-fit items-center gap-2.5 rounded-sm text-base font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Image
                        src="/images/admin/avatar-placeholder.svg"
                        alt=""
                        width={32}
                        height={32}
                      />
                      {user.name}
                    </Link>
                  </TableCell>
                  <TableCell className="px-5 py-3.5">
                    <span className="inline-flex rounded-full border px-2 py-0.5 text-xs font-medium">
                      {USER_MODE_LABELS[getUserMode(user.localGuideStatus)]}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-sm font-normal">
                    {user.idVerification
                      ? getCountryName(user.idVerification.nationalityCode)
                      : '—'}
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-sm font-normal">
                    {user.idVerification ? getIdTypeLabel(user.idVerification.idType) : '—'}
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-sm font-normal text-secondary-text">
                    {user.idVerification ? (
                      <time dateTime={user.idVerification.submittedAt.toISOString()}>
                        {formatDateTime(user.idVerification.submittedAt)}
                      </time>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="px-5 py-3.5">
                    <AdminStatusBadge status={user.localGuideStatus} />
                  </TableCell>
                  <TableCell className="px-5 py-3.5 text-right">
                    <Button
                      asChild
                      variant="outline"
                      className="h-9.5 rounded-[10px] text-sm font-semibold"
                    >
                      <Link
                        href={`/admin/id-reviews/${user.id}`}
                        aria-label={`Review ${user.name}'s application`}
                      >
                        Review
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="h-48 px-5 text-center">
                  <p className="text-base font-semibold">{selectedTab.emptyText}</p>
                  <p className="mt-1 text-sm font-normal text-secondary-text">
                    {status === 'PENDING'
                      ? 'New applications will appear here.'
                      : 'Choose another status to see other applications.'}
                  </p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
