import { redirect } from 'next/navigation'

import { requireAdmin } from '@/lib/session'

// There's no separate dashboard: the Users page (with the summary cards) is the admin home.
// This keeps old /admin links working.
export default async function AdminHomePage() {
  await requireAdmin()
  redirect('/admin/users')
}
