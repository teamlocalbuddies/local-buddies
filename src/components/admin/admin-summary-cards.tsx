import Link from 'next/link'

import { Card } from '@/components/ui/card'
import { prisma } from '@/lib/prisma'

// The four numbers at the top of the admin home (/admin/users). Cards with a link open the
// matching list. Only render it in admin pages (they call requireAdmin()).
export async function AdminSummaryCards() {
  const [users, pendingReviews, meetups, localGuides] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { localGuideStatus: 'PENDING' } }),
    prisma.meetup.count(),
    prisma.user.count({ where: { localGuideStatus: 'APPROVED' } })
  ])

  const cards = [
    { label: 'Total users', value: users, href: '/admin/users' },
    { label: 'Waiting for review', value: pendingReviews, href: '/admin/id-reviews' },
    { label: 'Total meetups', value: meetups },
    {
      label: 'Approved local guides',
      value: localGuides,
      href: '/admin/users?localGuide=APPROVED'
    }
  ]

  return (
    <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {cards.map((card) => {
        const content = (
          <>
            <span className="text-sm font-normal text-secondary-text">{card.label}</span>
            <span className="text-2xl font-bold">{card.value}</span>
          </>
        )
        return (
          <li key={card.label}>
            {card.href ? (
              <Link
                href={card.href}
                className="block h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="grid h-full gap-2 rounded-2xl border p-5 ring-0 hover:bg-primary-subtle">
                  {content}
                </Card>
              </Link>
            ) : (
              <Card className="grid h-full gap-2 rounded-2xl border p-5 ring-0">{content}</Card>
            )}
          </li>
        )
      })}
    </ul>
  )
}
