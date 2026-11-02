import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My profile · Local Buddies' }

// L-17 My profile, L-17c Edit home area
export default async function LocalMyProfilePage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">My profile</h1>
}
