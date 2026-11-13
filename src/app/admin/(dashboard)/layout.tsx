import { AdminNav } from '@/components/admin/admin-nav'
import { requireAdmin } from '@/lib/session'

// Admin screens are laptop-only (see AGENTS.md → Responsive). Only admins get past
// requireAdmin(). Layouts don't re-run on every client-side navigation, so every admin page and
// admin action also calls requireAdmin() itself.
// TODO: sidebar from Figma (frontend team). AdminNav is a temporary placeholder.
export default async function AdminDashboardLayout({ children }: LayoutProps<'/admin'>) {
  await requireAdmin()

  return (
    <>
      <AdminNav />
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-6">{children}</div>
    </>
  )
}
