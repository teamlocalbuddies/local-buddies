import type { Metadata } from 'next'
import Link from 'next/link'

import type { LocalGuideStatus } from '@/generated/prisma/client'
import { getDisplayName } from '@/lib/display-name'
import { formatDateTime } from '@/lib/format'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'

export const metadata: Metadata = { title: 'ID reviews · Local Buddies' }

const SECTIONS: { status: LocalGuideStatus; title: string; emptyText: string }[] = [
  { status: 'PENDING', title: 'Waiting for review', emptyText: 'Nobody is waiting.' },
  { status: 'APPROVED', title: 'Approved', emptyText: 'No approved local guides yet.' },
  { status: 'REJECTED', title: 'Rejected', emptyText: 'No rejected applications.' }
]

// A-01 ID review queue
// Local guide applications by status. There's no ID document check yet: admins approve or reject
// on each application's page (/admin/id-reviews/[id]).
export default async function IdReviewsPage() {
  await requireAdmin()

  const users = await prisma.user.findMany({
    where: { localGuideStatus: { in: ['PENDING', 'APPROVED', 'REJECTED'] } },
    // Oldest applications first, so they get reviewed first.
    orderBy: { updatedAt: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      localGuideStatus: true,
      localGuideReviewedAt: true,
      localGuideRejectionReason: true,
      profile: { select: { displayName: true, location: { select: { name: true } } } }
    }
  })

  return (
    <>
      <h1 className="text-2xl font-bold">ID reviews</h1>
      {SECTIONS.map((section) => {
        const sectionUsers = users.filter((user) => user.localGuideStatus === section.status)
        return (
          <section key={section.status} className="grid gap-3">
            <h2 className="text-xl font-bold">
              {section.title} ({sectionUsers.length})
            </h2>
            {sectionUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground">{section.emptyText}</p>
            ) : (
              <ul className="grid gap-2">
                {sectionUsers.map((user) => (
                  <li key={user.id}>
                    <Link
                      href={`/admin/id-reviews/${user.id}`}
                      className="grid gap-1 rounded-xl border bg-card p-4 hover:bg-muted"
                    >
                      <span className="text-lg font-semibold">{getDisplayName(user)}</span>
                      <span className="text-sm text-muted-foreground">
                        {user.email} · {user.profile?.location?.name ?? 'No location'}
                      </span>
                      {user.localGuideReviewedAt ? (
                        <span className="text-xs font-medium text-muted-foreground">
                          Reviewed {formatDateTime(user.localGuideReviewedAt)}
                        </span>
                      ) : null}
                      {user.localGuideRejectionReason ? (
                        <span className="text-sm">Reason: {user.localGuideRejectionReason}</span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </>
  )
}
