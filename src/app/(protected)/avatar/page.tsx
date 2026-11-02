import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'My avatar · Local Buddies' }

// C-07 My avatar
export default async function MyAvatarPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">My avatar</h1>
}
