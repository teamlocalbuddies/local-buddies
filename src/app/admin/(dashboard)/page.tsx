import type { Metadata } from 'next'
import Link from 'next/link'

import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'

export const metadata: Metadata = { title: 'Admin · Local Buddies' }

// Admin dashboard: a few numbers. The cards link to the matching filtered lists.
export default async function AdminDashboardPage() {
  await requireAdmin()

  const [users, localGuides, pendingReviews, suspended, admins, meetups, meetupsByStatus] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { localGuideStatus: 'APPROVED' } }),
      prisma.user.count({ where: { localGuideStatus: 'PENDING' } }),
      prisma.user.count({ where: { status: 'SUSPENDED' } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.meetup.count(),
      prisma.meetup.groupBy({ by: ['status'], _count: { _all: true } })
    ])

  const cards = [
    { label: 'Users', value: users, href: '/admin/users' },
    {
      label: 'Approved local guides',
      value: localGuides,
      href: '/admin/users?localGuide=APPROVED'
    },
    { label: 'Waiting for review', value: pendingReviews, href: '/admin/id-reviews' },
    { label: 'Suspended users', value: suspended, href: '/admin/users?status=SUSPENDED' },
    { label: 'Admins', value: admins, href: '/admin/admins' },
    { label: 'Meetups', value: meetups },
    ...meetupsByStatus.map((group) => ({
      label: `Meetups · ${group.status.toLowerCase()}`,
      value: group._count._all
    }))
  ]

  return (
    <>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => {
          const content = (
            <>
              <span className="text-sm text-muted-foreground">{card.label}</span>
              <span className="text-2xl font-bold">{card.value}</span>
            </>
          )
          return (
            <li key={card.label}>
              {'href' in card && card.href ? (
                <Link
                  href={card.href}
                  className="grid gap-1 rounded-xl border bg-card p-4 hover:bg-muted"
                >
                  {content}
                </Link>
              ) : (
                <div className="grid gap-1 rounded-xl border bg-card p-4">{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
