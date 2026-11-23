import { AdminNav } from '@/components/admin/admin-nav'
import { getDisplayName } from '@/lib/display-name'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/session'

// Admin screens are laptop-only (see AGENTS.md → Responsive). Only admins get past
// requireAdmin(). Layouts don't re-run on every client-side navigation, so every admin page and
// admin action also calls requireAdmin() itself.
export default async function AdminDashboardLayout({ children }: LayoutProps<'/admin'>) {
  const session = await requireAdmin()
  const [profile, pendingReviews] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId: session.user.id },
      select: { displayName: true }
    }),
    prisma.user.count({ where: { localGuideStatus: 'PENDING' } })
  ])

  return (
    <div className="grid min-h-dvh grid-cols-[240px_minmax(0,1fr)]">
      <a
        href="#admin-content"
        className="sr-only z-50 rounded-lg bg-card px-4 py-3 text-sm font-semibold text-primary focus:not-sr-only focus:fixed focus:top-4 focus:left-64"
      >
        Skip to content
      </a>
      <AdminNav
        name={getDisplayName({ name: session.user.name, profile })}
        pendingReviews={pendingReviews}
      />
      <div id="admin-content" tabIndex={-1} className="min-w-0 px-10 pt-8 pb-10 outline-none">
        <div className="grid gap-6">{children}</div>
      </div>
    </div>
  )
}
