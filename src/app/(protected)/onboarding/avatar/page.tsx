import type { Metadata } from 'next'
import { requireSession } from '@/lib/session'

export const metadata: Metadata = { title: 'Avatar · Local Buddies' }

// C-04 Avatar intro, C-04a Choose character, C-04b Avatar ready
export default async function AvatarSetupPage() {
  await requireSession()

  return <h1 className="text-2xl font-bold">Avatar</h1>
}
