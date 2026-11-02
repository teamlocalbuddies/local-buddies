import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Users · Local Buddies' }

// A-03 Users
export default async function AdminUsersPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Users</h1>
}
