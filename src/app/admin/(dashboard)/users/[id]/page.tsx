import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'User · Local Buddies' }

// A-04 User detail
export default async function AdminUserDetailPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">User</h1>
}
