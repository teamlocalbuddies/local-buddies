import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Requests · Local Buddies' }

// L-06 Requests
export default async function RequestsPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Requests</h1>
}
