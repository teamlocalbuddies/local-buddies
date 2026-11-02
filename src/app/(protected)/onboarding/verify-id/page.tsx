import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Verify ID · Local Buddies' }

// C-05 Verify intro, C-05a ID form, C-05b–d Verification status
export default async function VerifyIdPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Verify ID</h1>
}
