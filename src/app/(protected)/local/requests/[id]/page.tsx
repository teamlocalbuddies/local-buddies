import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Request · Local Buddies' }

// L-07 Request detail, L-08 Decline sheet, L-09 Request accepted
export default async function RequestDetailPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Request</h1>
}
