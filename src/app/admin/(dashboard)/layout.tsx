import { requireSession } from '@/lib/session'

// TODO: sidebar, admin-only check
export default async function AdminDashboardLayout({ children }: LayoutProps<'/admin'>) {
  await requireSession()

  return children
}
